import { prisma } from "$utils/prisma.utils"
import * as XLSX from "xlsx"

export async function upload() {
  const file = await prisma.file.create({
    data: {
      filename: "dummy.xlsx",
      status: "IN_PROGRESS"
    }
  })

  // simulate background process
  setTimeout(async () => {
    try {
      // 🔥 READ EXCEL
      const workbook = XLSX.readFile("uploads/dummy.xlsx")

      const sheetName = workbook.SheetNames[0]
      const sheet = workbook.Sheets[sheetName]

      const rows = XLSX.utils.sheet_to_json(sheet)

      console.log("Parsed Excel:", rows)

      // 🔥 SAVE TO DB (simple)
      for (const row of rows as any[]) {
        await prisma.fileRow.create({
          data: {
            name: row.name || "unknown",
            fileId: file.id
          }
        })
      }

      // ✅ update status DONE
      await prisma.file.update({
        where: { id: file.id },
        data: { status: "DONE" }
      })

    } catch (err) {
      console.error(err)

      // ❌ kalau error
      await prisma.file.update({
        where: { id: file.id },
        data: { status: "FAILED" }
      })
    }
  }, 5000)

  return file
}

export async function getAll({ page = 1, limit = 10, search, status }: any) {
  const where: any = {}

  if (search) {
    where.filename = {
      contains: search
    }
  }

  if (status) {
    where.status = status
  }

  const skip = (page - 1) * limit

  const [data, total] = await Promise.all([
    prisma.file.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" }
    }),
    prisma.file.count({
      where
    })
  ])

  return {
    data,
    meta: {
      page,
      limit,
      total,
      totalPage: Math.ceil(total / limit)
    }
  }
}

export async function retry(id: number) {
  const existing = await prisma.file.findUnique({
    where: { id }
  })

  if (!existing) {
    throw new Error("File not found")
  }

  if (existing.status !== "FAILED") {
    return {
      message: "Retry only allowed for FAILED files",
      file: existing
    }
  }

  const file = await prisma.file.update({
    where: { id },
    data: { status: "IN_PROGRESS" }
  })

  setTimeout(async () => {
    try {
      const workbook = XLSX.readFile("uploads/dummy.xlsx")
      const sheet = workbook.Sheets[workbook.SheetNames[0]]
      const rows = XLSX.utils.sheet_to_json(sheet)

      // bersihin dulu data lama (kalau ada)
      await prisma.fileRow.deleteMany({
        where: { fileId: id }
      })

      for (const row of rows as any[]) {
        await prisma.fileRow.create({
          data: {
            name: row.name || "unknown",
            fileId: id
          }
        })
      }

      await prisma.file.update({
        where: { id },
        data: { status: "DONE" }
      })

    } catch (e) {
      await prisma.file.update({
        where: { id },
        data: { status: "FAILED" }
      })
    }
  }, 3000)

  return {
    message: "Retry started",
    file
  }
}
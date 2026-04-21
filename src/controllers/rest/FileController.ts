import { Request, Response } from "express"
import * as FileService from "$services/FileService"

export async function upload(req: Request, res: Response) {
  const result = await FileService.upload()

  return res.json(result)
}

export async function getAll(req: Request, res: Response) {
  const { page = 1, limit = 10, search, status } = req.query

  const result = await FileService.getAll({
    page: Number(page),
    limit: Number(limit),
    search: search as string,
    status: status as string
  })

  return res.json(result)
}

export async function retry(req: Request, res: Response) {
  const id = Number(req.params.id)

  const result = await FileService.retry(id)

  return res.json(result)
}
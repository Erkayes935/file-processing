import { PrismaClient } from "@prisma/client"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

const prisma = new PrismaClient()

const JWT_SECRET = process.env.JWT_SECRET || "secret"

export async function register(payload: any) {
  try {
    const { email, password } = payload

    // cek user sudah ada
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return {
        status: false,
        message: "Email already registered"
      }
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword
      }
    })

    return {
      status: true,
      data: {
        id: user.id,
        email: user.email
      }
    }

  } catch (error) {
    return {
      status: false,
      message: "Register failed"
    }
  }
}

export async function login(payload: any) {
  try {
    const { email, password } = payload

    const user = await prisma.user.findUnique({
      where: { email }
    })

    if (!user) {
      return {
        status: false,
        message: "User not found"
      }
    }

    const isMatch = await bcrypt.compare(password, user.password)

    if (!isMatch) {
      return {
        status: false,
        message: "Invalid password"
      }
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: "1d" }
    )

    return {
      status: true,
      data: {
        token
      }
    }

  } catch (error) {
    return {
      status: false,
      message: "Login failed"
    }
  }
}
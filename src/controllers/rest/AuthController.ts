import { Request, Response } from "express"
import * as AuthService from "$services/AuthService"
import { handleServiceErrorWithResponse, response_success } from "$utils/response.utils"

export async function register(req: Request, res: Response): Promise<Response> {
  const serviceResponse = await AuthService.register(req.body)

  if (!serviceResponse.status)
    return handleServiceErrorWithResponse(res, serviceResponse)

  return response_success(res, serviceResponse.data, "Register success")
}

export async function login(req: Request, res: Response): Promise<Response> {
  const serviceResponse = await AuthService.login(req.body)

  if (!serviceResponse.status)
    return handleServiceErrorWithResponse(res, serviceResponse)

  return response_success(res, serviceResponse.data, "Login success")
}
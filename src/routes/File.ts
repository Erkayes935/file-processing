import { Router } from "express"
import * as FileController from "$controllers/rest/FileController"
import { authMiddleware } from "$middlewares/authMiddleware"

const FileRoutes = Router()

FileRoutes.post("/upload", authMiddleware, FileController.upload)
FileRoutes.post("/:id/retry", authMiddleware, FileController.retry)
FileRoutes.get("/", authMiddleware, FileController.getAll)

export default FileRoutes
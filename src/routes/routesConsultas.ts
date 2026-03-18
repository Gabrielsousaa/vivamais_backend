import express from "express"
const router = express.Router();
import * as consultasController from "../controllers/ConsultaController.js"
import { authMiddleware, checkRole } from '../middlewares/auth.js'

router.get("/consultas", authMiddleware, checkRole('paciente'), consultasController.findAll)
router.get("/consultas/:id", authMiddleware, checkRole('paciente'), consultasController.findOne)

export default router
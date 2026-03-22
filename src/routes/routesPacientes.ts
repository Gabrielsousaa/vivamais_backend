import express from "express"
const router = express.Router();
import * as pacienteController from "../controllers/PacienteController.js"
import { authMiddleware, checkRole } from "../middlewares/auth.js"
import * as consultasController from "../controllers/ConsultaController.js"


router.get("/pacientes", authMiddleware, checkRole(['paciente']), pacienteController.findAll)
router.post("/paciente", pacienteController.create)
router.get("/paciente/:id_paciente", authMiddleware, checkRole(['paciente']), pacienteController.findOne)
router.post("/agendar-consulta", authMiddleware, checkRole(['paciente']), consultasController.agendar)

router.get("/paciente/minhas-consultas/:id_paciente", authMiddleware, checkRole(['paciente']), pacienteController.consultas_paciente)
export default router
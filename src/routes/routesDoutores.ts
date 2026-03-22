import express from "express"
const router = express.Router();
import * as doutorController from "../controllers/DoutorController.js"
import { authMiddleware, checkRole } from "../middlewares/auth.js"
import * as consultasController from "../controllers/ConsultaController.js"

router.get('/doutores', authMiddleware, checkRole([ 'doutor']), doutorController.findAll)
router.get('/doutor/:id', authMiddleware, checkRole([ 'doutor']), doutorController.findOne)
router.post('/doutor', doutorController.create)
router.get('/consultas/doutor/:id_doutor', authMiddleware, checkRole([ 'doutor']), consultasController.consultas_doutor)


export default router
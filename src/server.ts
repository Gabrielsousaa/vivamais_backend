import dotenv from "dotenv"
dotenv.config()

import express from "express"
const app = express()
const router = express.Router();

interface IServerRequest {
    SYS_PORT: number
}

import swaggerUi from 'swagger-ui-express'
import swaggerFile from './swagger-output.json' with { type: "json" }
import { connectDatabase } from "./database/database.js"
import consultasRoutes from './routes/routesConsultas.js'
import pacientesRoutes from './routes/routesPacientes.js'
import doutoresRoutes from "./routes/routesDoutores.js"


import logger from "./utils/logger.js"
import { login } from "./middlewares/auth.js"

app.use(express.urlencoded({ extended: true }))
app.use(express.json())
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerFile))
router.post("/login", login)
app.use(consultasRoutes, pacientesRoutes, doutoresRoutes, router)



const env = process.env as unknown as IServerRequest

app.listen(env.SYS_PORT, () => {

    logger.info(`Server running on port ${env.SYS_PORT}`)

    connectDatabase();

})



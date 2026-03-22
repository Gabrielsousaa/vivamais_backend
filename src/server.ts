import dotenv from "dotenv"
dotenv.config()
import cors from 'cors'
import express from "express"
const app = express()

app.use(cors({
    origin: 'http://localhost:3001',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}))

const router = express.Router();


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

app.use(consultasRoutes, pacientesRoutes, doutoresRoutes, router)
router.post("/login", login)


app.listen(process.env.SYS_PORT, () => {

    logger.info(`Server running on port ${process.env.SYS_PORT}`)

    connectDatabase();

})



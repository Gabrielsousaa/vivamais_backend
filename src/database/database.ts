import { Sequelize } from "sequelize";
import dotenv from "dotenv"
dotenv.config()
import logger from "../utils/logger.js";



/*
const database = new Sequelize(process.env.DB_DATABASE_M, process.env.DB_USERNAME_M, process.env.DB_PASSWORD_M,
    { dialect: 'mariadb', host: process.env.DB_HOST_M, port: process.env.DB_PORT_M, timezone: "-03:00"})
*/
export interface IDatabaseRequest {
    DB_DATABASE: string,
    DB_USERNAME: string,
    DB_PASSWORD: string,
    DB_HOST: string,
    DB_PORT: number
}
export interface IDatabaseResponse {
    msg: string
}


const env = process.env as unknown as IDatabaseRequest

export const database = new Sequelize(
    env.DB_DATABASE,
    env.DB_USERNAME,
    env.DB_PASSWORD,
    {
        dialect: 'mysql',
        host: env.DB_HOST,
        port: env.DB_PORT
    })

export async function connectDatabase() {

    await database.sync({ logging: false ,alter: true})

    await database.authenticate().then(() => {
        logger.info("connection with database... successful")
    }).catch((error) => {
        logger.error("connection with database... failed", error.original.sqlMessage)
    })

}

export default connectDatabase

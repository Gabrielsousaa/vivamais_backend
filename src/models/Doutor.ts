import Sequelize from "sequelize"
import { database } from '../database/database.js'

const Doutor = database.define("tb_doutores", {
    id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true
    },
    nome: {
        type: Sequelize.STRING,
        allowNull: false,
    },
    cpf: {
        type: Sequelize.STRING,
        allowNull: false,
    },
    crm: {
        type: Sequelize.STRING,
        allowNull: false
    },
    especializacao: {
        type: Sequelize.STRING,
        allowNull: false
    },
    password: {
        type: Sequelize.STRING,
        allowNull: false
    }

}, { timestamps: false, name: { singular: "doutor", plural: "doutores" } })



export default Doutor
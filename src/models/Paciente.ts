import Sequelize from "sequelize"
import { database } from "../database/database.js"


const Paciente = database.define("tb_paciente", {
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
    convenio: {
        type: Sequelize.BOOLEAN,
        allowNull: true
    },
    nconvenio: {
        type: Sequelize.INTEGER,
        allowNull: true
    },
    telefone: {
        type: Sequelize.STRING,
        allowNull: false
    },
    email: {
        type: Sequelize.STRING,
        allowNull: false
    },
    password: {
        type: Sequelize.STRING,
        allowNull: false
    }
}, { timestamps: false, name: { singular: "paciente", plural: "pacientes" } })



export default Paciente
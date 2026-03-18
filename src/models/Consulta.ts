import Sequelize from 'sequelize'
import { database } from '../database/database.js'
import Paciente from './Paciente.js'
import Doutor from './Doutor.js'

const Consulta = database.define("tb_consultas", {
    id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    desc: {
        type: Sequelize.STRING
    },
    status: {
        type: Sequelize.ENUM('agendada', 'realizada', 'cancelada','pendente'),
        allowNull: false,
        defaultValue: 'pendente'
    },
    id_doutor: {
        type: Sequelize.INTEGER,
    },
    id_paciente: {
        type: Sequelize.INTEGER,

    },
    data:{
        type: Sequelize.DATEONLY,
        allowNull: false,
    },
    horario:{
        type: Sequelize.TIME,
        allowNull: false,
    }


}, {
    timestamps: false,


}

)


Consulta.belongsTo(Doutor, { foreignKey: 'id_doutor',as: "doutor" })
Consulta.belongsTo(Paciente, { foreignKey: 'id_paciente' ,as: "paciente" })
Paciente.hasMany(Consulta, { foreignKey: 'id_paciente' })
Doutor.hasMany(Consulta, { foreignKey: 'id_doutor' })

export default Consulta
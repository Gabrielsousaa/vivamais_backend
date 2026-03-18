import type { Request, Response } from "express"
import Paciente from "../models/Paciente.js"
import logger from "../utils/logger.js"
import jwt from "jsonwebtoken"
import bcrypt from "bcrypt"
import dotenv from "dotenv"
import Consulta from "../models/Consulta.js"
import Doutor from "../models/Doutor.js"
dotenv.config()


interface IPacienteRequest {
    nome: string
    cpf: string
    convenio: boolean
    nconvenio: string
    telefone: string
    email: string
    password: string
}

interface IPacienteResponse {
    id: number
    nome: string
    convenio: boolean
    nconvenio: string
    email: string
}


export async function consultas_paciente(req: Request, res: Response) {
    const { id_paciente } = req.params
    const pacienteId = await Paciente.findOne({ where: { id: id_paciente } }) as unknown as IPacienteResponse

    if (!pacienteId) {
        return res.status(400).json({ msg: "Paciente não existe no sistema" })
    }
    const consultas = await Consulta.findAll({
        where: { id_paciente: id_paciente },
        attributes: ['id', 'data', 'horario', 'desc', 'status'],
        include: [{ model: Doutor, as: "doutor", attributes: ['nome'] },]
    })
    return res.json({ consultas })
}


export async function findAll(req: Request, res: Response) {
    const pacientes = await Paciente.findAll
        ({ attributes: ['id', 'nome', 'convenio', 'nconvenio'] }) as unknown as IPacienteResponse[];
    logger.info(`Lista de pacientes ${pacientes.length} retornada com sucesso`)
    return res.json({ pacientes })

}

export async function findOne(req: Request, res: Response) {
    const { id_paciente } = req.params
    const pacienteId = await Paciente.findOne({ where: { id: id_paciente } }) as unknown as IPacienteResponse
    const dadosPaciente: IPacienteResponse = pacienteId as unknown as IPacienteResponse


    if (!pacienteId) {
        logger.warn(`Paciente com id ${id_paciente} não encontrado no sistema`)
        return res.status(400).json({ msg: "Paciente não existe no sistema" })

    } else {
        const token = jwt.sign({ id: dadosPaciente.id }, process.env.JWT_SECRET as string, { expiresIn: '1h' })

        logger.info(`Paciente com id ${id_paciente} retornado com sucesso`)
        return res.json({ dadosPaciente: { "nome": dadosPaciente.nome, "convenio": dadosPaciente.convenio, "nconvenio": dadosPaciente.nconvenio }, token })
    }

}

export async function create(req: Request, res: Response) {

    try {
        const dadosPaciente: IPacienteRequest = req.body
        const cpfExists = await Paciente.findOne({ where: { cpf: dadosPaciente.cpf } })
        const emailExists = await Paciente.findOne({ where: { email: dadosPaciente.email } })




        if (!dadosPaciente.nome || !dadosPaciente.cpf || !dadosPaciente.telefone || !dadosPaciente.email) {
            logger.warn("Campos obrigatórios não preenchidos para criação de paciente")
            return res.status(400).json({ msg: "Campos obrigatórios não preenchidos" })
        }

        if (dadosPaciente.convenio === true) {
            if (!dadosPaciente.nconvenio) {
                logger.warn("Número do convênio não informado para criação de paciente")
                return res.status(400).json({ msg: "Número do convênio não informado" })
            }
        } else if (dadosPaciente.convenio === false) {
            if (dadosPaciente.nconvenio) {
                logger.warn("Número do convênio informado para paciente sem convênio")
                return res.status(400).json({ msg: "Número do convênio não deve ser informado para paciente sem convênio" })
            }
        }

        if (cpfExists || dadosPaciente.cpf == null || dadosPaciente.cpf == "") {
            logger.warn(`CPF ${dadosPaciente.cpf} já existe no sistema ou é inválido para criação de paciente`)
            return res.status(400).json({ msg: "CPF já existe no sistema ou vazio" })

        }
        if (emailExists || dadosPaciente.email == null || dadosPaciente.email == "") {
            logger.warn(`Email ${dadosPaciente.email} já existe no sistema ou é inválido para criação de paciente`)
            return res.status(400).json({ msg: "Email já existe no sistema ou vazio" })
        }

        if (dadosPaciente.password == null || dadosPaciente.password == "") {
            logger.warn("Senha não informada para criação de paciente")
            return res.status(400).json({ msg: "Senha não informada" })
        }

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(dadosPaciente.password, salt)

        const novoPaciente = await Paciente.create({
            nome: dadosPaciente.nome,
            cpf: dadosPaciente.cpf,
            convenio: dadosPaciente.convenio,
            nconvenio: dadosPaciente.nconvenio,
            telefone: dadosPaciente.telefone,
            email: dadosPaciente.email,
            password: hashedPassword
        }) as unknown as IPacienteRequest

        const token = jwt.sign({ email: novoPaciente.email, role: "paciente" },
            process.env.JWT_SECRET as string, { expiresIn: "1d" })

        logger.info(`Novo Paciente adicionado com sucesso: ${novoPaciente.nome} 
            - Email: ${dadosPaciente.email}`)
        return res.status(201).json({ msg: "Paciente criado com sucesso!!", token })

    } catch (error) {
        logger.error("Erro ao criar paciente")
        return res.status(500).json({ msg: `Erro interno do servidor ${error}` })
    }



}

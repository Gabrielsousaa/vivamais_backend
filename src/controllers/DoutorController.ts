import type { Request, Response } from "express"
import Doutor from "../models/Doutor.js"
import logger from "../utils/logger.js"
import jwt from "jsonwebtoken"
import bcryp from "bcrypt"


interface IDoutorRequest {

    nome: string
    cpf: string
    crm: string
    especializacao: string
    password: string
}

interface IDoutorResponse {
    id: number
    nome: string
    especializacao: string
    crm: string
}

export async function findAll(req: Request, res: Response) {
    const doutores = await Doutor.findAll
        ({ attributes: ['id', 'nome', 'especializacao', 'crm'] }) as unknown as IDoutorResponse[];
    logger.info(`Lista de doutores ${doutores.length} retornada com sucesso`)
    return res.json({ doutores })

}
export async function findOne(req: Request, res: Response) {
    const doutor = req.params
    const dadosDoutor: IDoutorResponse = await Doutor.findOne({ where: [doutor] }) as unknown as IDoutorResponse

    if (!dadosDoutor) {
        logger.warn(`Doutor com id ${doutor.id} não encontrado no sistema`)
        return res.status(400).json({ msg: "Doutor não existe no sistema" })

    } else {
        return res.json({
            dadosDoutor: {
                "nome": dadosDoutor.nome,
                "especializacao": dadosDoutor.especializacao, "crm": dadosDoutor.crm
            }
        })
    }

}

export async function create(req: Request, res: Response) {
    try {
        const dadosDoutor: IDoutorRequest = req.body

        const cpfExists = await Doutor.findOne({ where: { cpf: dadosDoutor.cpf } })
        const crmexists = await Doutor.findOne({ where: { crm: dadosDoutor.crm } })


        if (cpfExists) {
            logger.warn(`CPF ${dadosDoutor.cpf} já existe no sistema`)
            return res.status(400).json({ msg: "CPF já existe no sistema" })
        }

        if (crmexists) {
            logger.warn(`CRM ${dadosDoutor.crm} já existe no sistema`)
            return res.status(400).json({ msg: "CRM já existe no sistema" })
        }

        if (!dadosDoutor.nome || !dadosDoutor.cpf || !dadosDoutor.crm || !dadosDoutor.especializacao) {
            logger.warn("Campos obrigatórios não preenchidos para criação de doutor")
            return res.status(400).json({ msg: "Campos obrigatórios não preenchidos" })
        }

        if (dadosDoutor.password == null || dadosDoutor.password == "") {
            logger.warn("Senha não informada para criação de doutor")
            return res.status(400).json({ msg: "Senha não informada" })
        }

        //hash da senha
        const salt = await bcryp.genSalt(10)
        const hashedPassword = await bcryp.hash(dadosDoutor.password, salt)


        const novoDoutor = await Doutor.create({
            nome: dadosDoutor.nome,
            cpf: dadosDoutor.cpf,
            crm: dadosDoutor.crm,
            especializacao: dadosDoutor.especializacao,
            password: hashedPassword
        }) as unknown as IDoutorRequest

        //token novo usuario para continuar logado no sistema
        const token = jwt.sign({ crm: novoDoutor.crm, role: "doutor" },
            process.env.JWT_SECRET as string, { expiresIn: "1d" })

        logger.info(`Novo Doutor adicionado com sucesso: ${novoDoutor.nome} - CRM: ${novoDoutor.crm}`)
        return res.status(201).json({ msg: "Doutor criado com sucesso!!", token })

    } catch (error) {
        logger.error("Erro ao criar doutor")
        return res.status(500).json({ msg: "Erro interno do servidor" })
    }

}




import type { Request, Response } from "express"
import Consulta from "../models/Consulta.js"
import Doutor from "../models/Doutor.js"
import Paciente from "../models/Paciente.js"


interface IConsultaRequest {

    desc: string,
    data: string,
    horario: string,
    status: "agendada" | "realizada" | "cancelada" | "pendente",
    id_doutor: number,
    id_paciente: number
}


interface IDoutor {
    id_doutor: number,
    nome: string,
}


export async function consultas_doutor(req: Request, res: Response) {
    const { id_doutor } = req.params

    const doutorId: IDoutor = await Doutor.findOne({ where: { id: id_doutor } }) as unknown as IDoutor

    if (!doutorId) {
        return res.status(400).json({ msg: "Doutor não existe no sistema" })
    }
    const consultas = await Consulta.findAll({
        where: { id_doutor },
        attributes: ['id', 'data', 'horario', 'desc', 'status'],
        include: [{ model: Paciente, as: "paciente", attributes: ['nome'] },]
    })

    if (consultas.length === 0) {
        return res.status(404).json({ msg: "Nenhuma consulta encontrada para este doutor" })
    }

    return res.json({
        "doutor":
            id_doutor,
        Doutor: doutorId.nome,
        "pacientes":
            consultas
    }

    )
}

export async function findAll(req: Request, res: Response) {
    const consultas = await Consulta.findAll({
        attributes: ['id', 'data', 'horario', 'desc', 'status'],
        include: [{ model: Paciente, as: "paciente", attributes: ['nome'] },
        { model: Doutor, as: "doutor", attributes: ['nome'] }]
    })

    return res.json({ consultas })

}
export async function findOne(req: Request, res: Response) {
    const { id } = req.params

    const consultaId = await Consulta.findOne({ where: { id } })

    if (!consultaId) {
        return res.status(400).json({ msg: "Consulta não existe no sistema" })

    } else {
        return res.json(consultaId)
    }

}

export async function agendar(req: Request, res: Response) {
    try {
        const dados = req.body as IConsultaRequest
        const { id_doutor, id_paciente } = dados

        const doutorId = await Doutor.findOne({ where: { id: id_doutor } })
        const pacienteId = await Paciente.findOne({ where: { id: id_paciente } })


        const doutorHora = await Consulta.findOne({ where: { id_doutor, horario: dados.horario } })

        const hoje: string = new Date().toISOString().split('T')[0] as string;


        if (dados.data < hoje) {
            return res.status(400).json({ msg: "Data da consulta não pode ser agendada no passado" })
        }


        if (dados.horario < "08:00" || dados.horario > "18:00") {
            return res.status(400).json({ msg: "Horário fora do intervalo de funcionamento" })
        }

        if (doutorHora) {
            return res.status(400).json({ msg: "Doutor já tem uma consulta agendada nesse horário" })
        }


        if (!doutorId) {

            return res.status(400).json({ msg: "Doutor não existe no sistema" })
        }
        if (!pacienteId) {
            return res.status(400).json({ msg: "Paciente não existe no sistema" })
        }

        const novaConsulta = await Consulta.create({
            id_paciente, id_doutor,
            horario: dados.horario,
            data: dados.data,
            desc: dados.desc,
            status: 'agendada'
        }) as unknown as IConsultaRequest

        return res.status(201).json({ msg: `Consulta agendada com sucesso!!` })
    } catch (error) {
        return res.status(400).json({ msg: `Erro ao agendar consulta ${error}` })
    }

}




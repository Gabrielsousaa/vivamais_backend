import dotenv from "dotenv";
dotenv.config();
import { type Request, type Response, type NextFunction } from "express";
import jwt from "jsonwebtoken";
import logger from "../utils/logger.js";
import Doutor from "../models/Doutor.js";
import Paciente from "../models/Paciente.js";
import bcrypt from "bcrypt";

interface IDoutorRequest {
    id: BigInteger
    nome: string
    crm: string
    password: string
}

interface IPacienteRequest {
    id: BigInteger
    nome: string
    email: string
    password: string
}


type UserLoginResponse = IDoutorRequest | IPacienteRequest


export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization || req.headers['authorization']

    if (!authHeader || typeof authHeader !== 'string') {
        return res.status(401).json({ msg: "Token não fornecido" });
    }

    const token = authHeader.replace(/bearer/i, "").trim();

    if (!token) {
        return res.status(401).json({ msg: "Token malformado ou vazio" })
    }

    try {

        const secret = process.env.JWT_SECRET

        if (!secret) {
            console.error("erro critico")
            return res.status(500).json({ msg: "Erro interno: Segredo não configurado" })
        }
        const decoded = jwt.verify(token, secret); // Verifique sem o 'as string' para testar se o TS reclama do .env
        req.user = decoded as UserLoginResponse;

        return next()

    } catch (err) {

        logger.warn("Token inválido ou expirado")
        return res.status(401).json({ msg: "Token inválido ou expirado" });
    }
};

export const checkRole = (roles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {

        const usuario = req.user?.role

        if (!usuario || !roles.includes(usuario)) {
            logger.warn(`[Acesso Negado]: Usuário com role ${usuario} tentou acessar sua rota restrita. `)
            return res.status(403).json({ msg: "Você não tem permissão para acessar este recurso. " })
            // Permissão concedida, segue para o Controller
        }
        next();
    };
};


export async function login(req: Request, res: Response) {
    const { identifier, password } = req.body;
    try {
        let user: UserLoginResponse | null = null;
        let role = "";

        user = await Doutor.findOne({ where: { crm: identifier } }) as unknown as IDoutorRequest
        role = "doutor";


        if (!user) {
            user = await Paciente.findOne({ where: { email: identifier } }) as unknown as IPacienteRequest
            role = "paciente";
        }

        if (!user) {
            return res.status(404).json({ msg: "Usuário não encontrado" });
        }

        if (identifier == null || identifier == "" || identifier == " ") {
            return res.status(404).json({ msg: "Usuario vazio" })
        }

        if (password == null || password == " " || password == "") {
            return res.status(404).json({ msg: "Senha vazia " })
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(404).json({ msg: "Usuário/Senha inválidas" });
        }
        const token = jwt.sign({ id: user.id, role: role }, process.env.JWT_SECRET as string, { expiresIn: "1d" });

        return res.status(200).json({ msg: `Login realizado com sucesso ${user.nome}`, token, role });

    } catch (error) {
        return res.status(500).json({ msg: "Erro interno no servidor", error });
    }
}
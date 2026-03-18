import { type Request, type Response, type NextFunction } from "express";
import dotenv from "dotenv";
dotenv.config();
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
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({ msg: "Token não fornecido" });
    }

    // O formato costuma ser "Bearer <TOKEN>"
    const [, token] = authHeader.split(" ");

    if (!token) {
        logger.warn("Token não fornecido no header de autorização")
        return res.status(401).json({ msg: "Token inválido" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET as string, { ignoreExpiration: true });
        req.user = decoded as UserLoginResponse; // Armazena os dados do usuário no objeto de requisição para uso posterior

        return next(); // Autorizado! Pode seguir para o Controller

    } catch (err) {

        logger.warn("Token inválido ou expirado")
        return res.status(401).json({ msg: "Token inválido ou expirado" });
    }
};

export const checkRole = (rolePermitida: string) => {
    return (req: Request, res: Response, next: NextFunction) => {

        const usuario = req.user

        if (usuario && usuario.role === rolePermitida) {

            return next(); // Permissão concedida, segue para o Controller
        }
        return res.status(403).json({ msg: "Acesso negado: função insuficiente" });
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
            user = await Paciente.findOne({ where: { email: identifier } })  as unknown as IPacienteRequest
            role = "paciente";
        }

        if (!user) {
            return res.status(404).json({ msg: "Usuário não encontrado" });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(404).json({ msg: "Usuário/Senha inválidas" });
        }
        const token = jwt.sign({ id: user.id, role: role}, process.env.JWT_SECRET as string, { expiresIn: "1d" });

        return res.status(200).json({ msg: `Login realizado com sucesso ${user.nome}`, token, role });

    } catch (error) {
        return res.status(500).json({ msg: "Erro interno no servidor" });
    }
}
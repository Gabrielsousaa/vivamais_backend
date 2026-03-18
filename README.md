# 🏥 VivaMais - Sistema de Gestão de Consultas Médicas

O **VivaMais** é uma API REST desenvolvida para modernizar o agendamento de consultas entre pacientes e doutores. O projeto foca em segurança, regras de negócio precisas e uma experiência de desenvolvedor facilitada através de documentação interativa.

---

## 🚀 Tecnologias Utilizadas

- **Node.js** & **Express**: Estrutura robusta para o servidor.
- **TypeScript**: Tipagem estática para evitar erros em tempo de desenvolvimento.
- **Sequelize (ORM)**: Manipulação de banco de dados SQL com JavaScript/TS.
- **JWT (JSON Web Token)**: Autenticação segura de utilizadores.
- **Bcrypt**: Criptografia de palavras-passe.
- **Swagger**: Documentação interativa da API.

---

## ⚙️ Funcionalidades Principais

- **Autenticação Híbrida**: Sistema de login único que identifica se o utilizador é um Paciente ou um Doutor.
- **Controle de Acesso (RBAC)**: Middlewares que restringem rotas específicas (ex: apenas pacientes podem agendar; apenas doutores podem ver todos os seus pacientes).
- **Validação de Agenda**: Bloqueio de agendamentos em horários fora do expediente (08:00 - 18:00) e validação de datas retroativas.
- **Documentação Automática**: Interface visual para teste de todos os endpoints.

---

## 🛠️ Como Executar o Projeto

1. **Clonar o repositório:**
   ```bash
   git clone [https://github.com/seu_repo/vivamais_backend.git](https://github.com/seu_repo/vivamais_backend.git)
   cd vivamais_backend

2. npm install

3. **Configurar Variáveis de Ambiente:**
- Crie um Arquivo .env na raiz seguindo o exemplo:
    DB_HOST = seu_host
    DB_USERNAME = vivamais
    DB_DATABASE = sua_database
    DB_PASSWORD = sua_senha
    DB_PORT = sua_porta
    JWT_SECRET= seu_segredo_super_seguro

4. **Executar o projeto**
- npm run dev

5. **Documentação**
- Acesse a documentação Swagger em: `http://localhost:3000/api-docs`
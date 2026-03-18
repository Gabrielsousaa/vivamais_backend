import swaggerAutogen from 'swagger-autogen'

const doc = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'VivaMais API',
      version: '1.0.0',
      description: 'Documentação da API de gestão de clínicas médicas',
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Servidor de Desenvolvimento',
      },
    ],
    components: {
      schemas: {
        Consulta: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            data: { type: 'string', format: 'date', example: '2026-03-25' },
            horario: { type: 'string', example: '14:30' },
            status: { type: 'string', example: 'agendada' },
            id_doutor: { type: 'integer', example: 10 },
            id_paciente: { type: 'integer', example: 1 }
          }
        },
        Paciente: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            nome: { type: 'string', example: 'John Dover' },
            cpf: { type: 'string', example: '915.152.030-34' },
            convenio: { type: 'boolean', example: '1' },
            nconvenio: { type: 'integer', example: "001 01/2021" },
            telefone: { type: 'string', example: '992524709' },
            email: { type: 'string', example: 'johndover01@email.com' },
            password: { type: 'string', example: '*********' }
          }
        },
        Doutor: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 10 },
            nome: { type: 'string', example: 'John Dover' },
            cpf: { type: 'string', example: '123.234.543-00' },
            crm: { type: 'string', example: 'CRM/SP 123456' },
            especializacao: { type: 'string', example: 'cardio' },
            password: { type: 'string', example: '*********' }

          }
        }
      },
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: ['./src/routes/*.ts'],

};
const outputFile = './swagger-output.json'
const endpointsFiles = ['./src/routes/routesConsultas.ts',
  './src/routes/routesPacientes', './src/routes/routesDoutores']

swaggerAutogen(outputFile, endpointsFiles, doc)

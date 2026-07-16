import express from "express";
import path from "path";
import { AppDataSource } from "./database/data-source";
import routes from "./routes";
import swaggerUi from "swagger-ui-express";
import swaggerDocument from "./swagger.json";

const app = express();

app.use(express.json());

// Servir arquivos estáticos de upload de imagens (Conceito A)
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Interface do Swagger UI para testar as rotas da API
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use(routes);

// Inicializa a conexão do TypeORM antes de rodar o servidor Express
AppDataSource.initialize()
    .then(() => {
        console.log("Banco de dados local (SQLite) conectado com sucesso!");
        app.listen(3000, () => {
            console.log("Servidor da oficina rodando na porta 3000!");
        });
    })
    .catch((error) => {
        console.error("Falha ao iniciar o banco de dados da oficina:", error);
    });
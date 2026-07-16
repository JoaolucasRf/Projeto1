import { Router } from "express";
import { ClienteController } from "./controllers/ClienteController";
import { VeiculoController } from "./controllers/VeiculoController";
import multer from "multer";
import path from "path";
import fs from "fs";

const routes = Router();
const clienteController = new ClienteController();
const veiculoController = new VeiculoController();

// Configuração do Multer para Upload de Fotos de Veículos
const uploadFolder = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadFolder)) {
    fs.mkdirSync(uploadFolder, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadFolder);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        const ext = path.extname(file.originalname);
        cb(null, file.fieldname + "-" + uniqueSuffix + ext);
    }
});

const upload = multer({ 
    storage,
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif/;
        const mimeType = allowedTypes.test(file.mimetype);
        const extName = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        
        if (mimeType && extName) {
            return cb(null, true);
        }
        cb(new Error("Apenas arquivos de imagem são permitidos (jpeg, jpg, png, gif)!"));
    }
});

// Rota raiz para status da API
routes.get("/", (req, res) => {
    res.json({ status: "online", mensagem: "API da Oficina Mecânica rodando com sucesso!" });
});

// Rota principal da oficina (Ação simultânea de Cliente + Veículo)
routes.post("/oficina/entrada", clienteController.cadastrarEntrada);

// Rotas do CRUD de Clientes
routes.get("/clientes", clienteController.listarTodos);
routes.put("/clientes/:id", clienteController.atualizar);
routes.delete("/clientes/:id", clienteController.deletar);

// Rotas do CRUD de Veículos
routes.get("/veiculos", veiculoController.listarTodos);
routes.patch("/veiculos/:id/setor", veiculoController.alterarSetor);

// Rota de Upload de Mídia (Veículo Foto) - Conceito A
routes.patch("/veiculos/:id/foto", (req, res, next) => {
    upload.single("foto")(req, res, (err) => {
        if (err) {
            return res.status(400).json({ erro: err.message });
        }
        next();
    });
}, veiculoController.definirFoto);

export default routes;
import { Request, Response } from "express";
import { AppDataSource } from "../database/data-source";
import { Veiculo } from "../entities/Veiculo";

const veiculoRepository = AppDataSource.getRepository(Veiculo);

export class VeiculoController {
    
    // CRUD: Listar todos os veículos que estão pátio da oficina
    async listarTodos(req: Request, res: Response): Promise<Response> {
        try {
            const veiculos = await veiculoRepository.find({ relations: ["cliente"] });
            return res.status(200).json(veiculos);
        } catch (error) {
            return res.status(500).json({ erro: "Erro ao listar veículos." });
        }
    }

    // CRUD: Atualizar setor do veículo (Ex: Mudar de "Pintura" para "Chapeação")
    async alterarSetor(req: Request, res: Response): Promise<Response> {
        const { id } = req.params;
        const { setorOficina } = req.body;

        // Validação de setor da oficina
        const setoresValidos = ["Mecânica", "Pintura", "Chapeação"];
        if (!setorOficina || !setoresValidos.includes(setorOficina)) {
            return res.status(400).json({ 
                erro: `Setor inválido. Os setores permitidos são: ${setoresValidos.join(", ")}.` 
            });
        }

        try {
            const veiculo = await veiculoRepository.findOneBy({ id: Number(id) });

            if (!veiculo) {
                return res.status(404).json({ erro: "Veículo não encontrado." });
            }

            veiculo.setorOficina = setorOficina;
            await veiculoRepository.save(veiculo);

            return res.status(200).json({ mensagem: "Setor do veículo atualizado com sucesso.", veiculo });
        } catch (error) {
            return res.status(500).json({ erro: "Erro ao atualizar setor do veículo." });
        }
    }

    // FUNCIONALIDADE ADICIONAL (CONCEITO A): Upload de imagem do veículo
    async definirFoto(req: Request, res: Response): Promise<Response> {
        const { id } = req.params;

        if (!req.file) {
            return res.status(400).json({ erro: "Nenhuma imagem foi enviada. Por favor, envie uma foto usando multipart/form-data." });
        }

        try {
            const veiculo = await veiculoRepository.findOneBy({ id: Number(id) });

            if (!veiculo) {
                return res.status(404).json({ erro: "Veículo não encontrado." });
            }

            // Salva a URL relativa do arquivo local
            veiculo.fotoUrl = `/uploads/${req.file.filename}`;
            await veiculoRepository.save(veiculo);

            return res.status(200).json({ 
                mensagem: "Foto do veículo cadastrada com sucesso!", 
                veiculo 
            });
        } catch (error) {
            return res.status(500).json({ erro: "Erro ao salvar a foto do veículo." });
        }
    }
}
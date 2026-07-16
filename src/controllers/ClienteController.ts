import { Request, Response } from "express";
import { AppDataSource } from "../database/data-source";
import { Cliente } from "../entities/Cliente";
import { Veiculo } from "../entities/Veiculo";

const clienteRepository = AppDataSource.getRepository(Cliente);

export class ClienteController {
    
    // FUNCIONALIDADE ESPECÍFICA: Cadastra o cliente e o veículo juntos (Entrada na Oficina)
    async cadastrarEntrada(req: Request, res: Response): Promise<Response> {
        const { nome, telefone, cpf, placa, modelo, marca, setorOficina } = req.body;

        // Validação detalhada de campos obrigatórios
        const camposObrigatorios = ["nome", "cpf", "placa", "modelo", "setorOficina"];
        const camposFaltantes = [];
        for (const campo of camposObrigatorios) {
            if (!req.body[campo]) {
                camposFaltantes.push(campo);
            }
        }
        if (camposFaltantes.length > 0) {
            return res.status(400).json({ 
                erro: `Os seguintes campos obrigatórios não foram preenchidos: ${camposFaltantes.join(", ")}.` 
            });
        }

        // Validação dos setores da oficina
        const setoresValidos = ["Mecânica", "Pintura", "Chapeação"];
        if (!setoresValidos.includes(setorOficina)) {
            return res.status(400).json({ 
                erro: `Setor '${setorOficina}' inválido. Os setores permitidos são: ${setoresValidos.join(", ")}.` 
            });
        }

        try {
            const veiculoRepository = AppDataSource.getRepository(Veiculo);

            // Validação de placa única ativa
            const veiculoExistente = await veiculoRepository.findOneBy({ placa });
            if (veiculoExistente) {
                return res.status(400).json({ 
                    erro: `Veículo com a placa '${placa}' já está cadastrado no pátio da oficina.` 
                });
            }

            // Busca se o cliente já existe por CPF para evitar duplicidades
            let cliente = await clienteRepository.findOne({ 
                where: { cpf },
                relations: ["veiculos"]
            });

            const novoVeiculo = new Veiculo();
            novoVeiculo.placa = placa;
            novoVeiculo.modelo = modelo;
            novoVeiculo.marca = marca || "";
            novoVeiculo.setorOficina = setorOficina;

            if (cliente) {
                // Vincula o veículo ao cliente existente
                novoVeiculo.cliente = cliente;
                await veiculoRepository.save(novoVeiculo);

                // Recarrega o cliente com os veículos atualizados
                cliente = await clienteRepository.findOne({
                    where: { id: cliente.id },
                    relations: ["veiculos"]
                }) as Cliente;

                return res.status(201).json({
                    mensagem: "Veículo registrado com sucesso para um cliente já cadastrado!",
                    dados: cliente
                });
            } else {
                // Cria um novo cliente
                const novoCliente = new Cliente();
                novoCliente.nome = nome;
                novoCliente.telefone = telefone || "";
                novoCliente.cpf = cpf;
                novoCliente.veiculos = [novoVeiculo];

                await clienteRepository.save(novoCliente);

                return res.status(201).json({
                    mensagem: "Entrada registrada com sucesso na oficina (Novo Cliente)!",
                    dados: novoCliente
                });
            }
        } catch (error: any) {
            return res.status(500).json({ erro: "Não foi possível registrar a entrada.", detalhes: error.message });
        }
    }

    // CRUD: Listar todos os clientes da oficina com seus respectivos carros
    async listarTodos(req: Request, res: Response): Promise<Response> {
        try {
            const clientes = await clienteRepository.find({ relations: ["veiculos"] });
            return res.status(200).json(clientes);
        } catch (error) {
            return res.status(500).json({ erro: "Erro ao buscar a lista de clientes." });
        }
    }

    // CRUD: Atualizar dados de contato do cliente
    async atualizar(req: Request, res: Response): Promise<Response> {
        const { id } = req.params;
        const { nome, telefone, cpf } = req.body;

        try {
            const cliente = await clienteRepository.findOneBy({ id: Number(id) });

            if (!cliente) {
                return res.status(404).json({ erro: "Cliente não encontrado." });
            }

            // Validação de unicidade do CPF se estiver sendo atualizado
            if (cpf && cpf !== cliente.cpf) {
                const cpfExistente = await clienteRepository.findOneBy({ cpf });
                if (cpfExistente) {
                    return res.status(400).json({ erro: "Já existe outro cliente cadastrado com este CPF." });
                }
            }

            cliente.nome = nome || cliente.nome;
            cliente.telefone = telefone || cliente.telefone;
            cliente.cpf = cpf || cliente.cpf;

            await clienteRepository.save(cliente);
            return res.status(200).json({ mensagem: "Cliente atualizado com sucesso", cliente });
        } catch (error) {
            return res.status(500).json({ erro: "Erro ao atualizar dados." });
        }
    }

    // CRUD: Remover cliente (e seus veículos saem juntos por causa do CASCADE no banco)
    async deletar(req: Request, res: Response): Promise<Response> {
        const { id } = req.params;

        try {
            const cliente = await clienteRepository.findOneBy({ id: Number(id) });

            if (!cliente) {
                return res.status(404).json({ erro: "Cliente não encontrado." });
            }

            await clienteRepository.remove(cliente);
            return res.status(200).json({ mensagem: "Cliente removido da oficina com sucesso." });
        } catch (error) {
            return res.status(500).json({ erro: "Erro ao remover cliente." });
        }
    }
}
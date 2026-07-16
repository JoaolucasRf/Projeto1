# Planejamento de Modificações - API Oficina Mecânica

Este documento descreve o estado atual do projeto em relação às **Regras de Negócio** estabelecidas e mapeia as modificações e melhorias necessárias para garantir a robustez e integridade do sistema.

---

## 🔍 Análise do Estado Atual (O que já está feito)

1. **Cadastro Simultâneo (Regra 1)**: Implementado no [ClienteController.ts](file:///c:/Users/JoaoRf/Desktop/oficina-backend/src/controllers/ClienteController.ts) salvando a entidade `Cliente` contendo o array de `Veiculo`. O `cascade: true` no relacionamento garante a inserção automática de ambos.
2. **Mapeamento de Posse (Regra 2)**: Os relacionamentos `@OneToMany` em [Cliente.ts](file:///c:/Users/JoaoRf/Desktop/oficina-backend/src/entities/Cliente.ts) e `@ManyToOne` em [Veiculo.ts](file:///c:/Users/JoaoRf/Desktop/oficina-backend/src/entities/Veiculo.ts) estão mapeados corretamente.
3. **Efeito Cascata (Regra 5)**: O delete em cascata está configurado com `onDelete: "CASCADE"` no relacionamento do veículo. Ao deletar o cliente, seus veículos são removidos automaticamente.

---

## ⚠️ O que precisamos MODIFICAR (Pontos Críticos e Melhorias)

Com base nas regras especificadas, identificamos lacunas na validação e na lógica de dados que devem ser modificadas:

### 1. Validação Restrita do Setor da Oficina (Regra 3 & Regra 4)
* **Problema atual**: O campo `setorOficina` aceita qualquer string arbitrária (ex: `"Porta-malas"`, `"Testes"`). O sistema não garante que o veículo vá apenas para os setores permitidos: **Mecânica, Pintura ou Chapeação**.
* **Modificação necessária**:
  - Criar um `Enum` ou um tipo estrito contendo apenas os três valores válidos.
  - Implementar uma validação no método `cadastrarEntrada` ([ClienteController.ts](file:///c:/Users/JoaoRf/Desktop/oficina-backend/src/controllers/ClienteController.ts)) e `alterarSetor` ([VeiculoController.ts](file:///c:/Users/JoaoRf/Desktop/oficina-backend/src/controllers/VeiculoController.ts)) para rejeitar qualquer valor fora do Enum com o Status `400 (Bad Request)`.

### 2. Tratamento de CPF Duplicado / Cliente Existente (Regra 1 & Regra 3)
* **Problema atual**: Se um cliente que já possui cadastro na oficina trouxer um novo carro (ou o mesmo carro em outra ocasião), o sistema criará um **novo registro de cliente** no banco de dados com o mesmo CPF, gerando redundância e duplicidade.
* **Modificação necessária**:
  - Antes de criar um `novoCliente`, a rota de entrada deve buscar se já existe um cliente cadastrado com o `cpf` fornecido.
  - Se o cliente já existir, o sistema deve associar o `novoVeiculo` ao cliente existente e salvá-lo, em vez de duplicar o cliente no banco.
  - Adicionar a propriedade `unique: true` na coluna `cpf` da entidade `Cliente` para garantir a integridade a nível de banco de dados.

### 3. Validação de Unicidade da Placa do Veículo
* **Problema atual**: O sistema permite cadastrar múltiplos veículos com a mesma placa no pátio da oficina.
* **Modificação necessária**:
  - Adicionar uma validação para impedir a entrada de um veículo se a placa informada já estiver atualmente ativa/cadastrada no sistema.

### 4. Melhoria no Retorno de Erros de Validação (Regra 3)
* **Problema atual**: Quando um campo obrigatório está ausente, o sistema retorna uma mensagem genérica: `"Por favor, preencha todos os campos obrigatórios."`.
* **Modificação necessária**:
  - Modificar a resposta para detalhar de forma precisa **quais** campos específicos estão faltando ou inválidos.

---

## 🛠️ Plano de Ação de Modificação

Aqui está o roteiro dos arquivos que deverão ser modificados:

### 1. Entidades ([src/entities](file:///c:/Users/JoaoRf/Desktop/oficina-backend/src/entities))
- **[Cliente.ts](file:///c:/Users/JoaoRf/Desktop/oficina-backend/src/entities/Cliente.ts)**: Configurar `@Column({ unique: true })` para a coluna `cpf`.
- **[Veiculo.ts](file:///c:/Users/JoaoRf/Desktop/oficina-backend/src/entities/Veiculo.ts)**: Criar e tipar o campo `setorOficina` com um enum/tipo literal (`"Mecânica" | "Pintura" | "Chapeação"`).

### 2. Controladores ([src/controllers](file:///c:/Users/JoaoRf/Desktop/oficina-backend/src/controllers))
- **[ClienteController.ts](file:///c:/Users/JoaoRf/Desktop/oficina-backend/src/controllers/ClienteController.ts)**:
  - Validar se o `setorOficina` fornecido é válido.
  - Buscar cliente por CPF antes de salvar. Se encontrado, adicionar o veículo à sua lista de veículos existentes.
  - Validar se a placa já existe no banco de dados para evitar veículos duplicados.
- **[VeiculoController.ts](file:///c:/Users/JoaoRf/Desktop/oficina-backend/src/controllers/VeiculoController.ts)**:
  - No método `alterarSetor`, validar se o novo `setorOficina` enviado no corpo da requisição é válido.

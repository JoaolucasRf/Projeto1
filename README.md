# Oficina Mecânica - Backend

Este é o backend da aplicação de **Oficina Mecânica**, desenvolvido em Node.js com TypeScript, Express, TypeORM e banco de dados SQLite.

---

## 🛠️ O que foi feito para rodar a aplicação

Para colocar a aplicação em funcionamento, foram realizados os seguintes passos:

1. **Análise Estrutural**:
   - Verificação do arquivo `package.json` para identificar as dependências (`express`, `typeorm`, `sqlite3`, etc.) e os scripts disponíveis.
   - Identificação do script principal de desenvolvimento (`npm run dev`), que utiliza o `nodemon` e o `ts-node` para executar o arquivo `src/app.ts`.

2. **Resolução de Problema de Execução no Windows (PowerShell)**:
   - Ao tentar rodar `npm run dev` diretamente no terminal PowerShell padrão do Windows, pode ocorrer um erro de segurança/permissão de execução (`PSSecurityException` / `UnauthorizedAccess`), indicando que a execução de scripts está desabilitada no sistema.
   - **Solução**: O servidor foi iniciado de forma segura contornando essa política usando o Prompt de Comando (`cmd.exe /c npm run dev`) ou ignorando temporariamente a restrição com a flag de política de execução.

3. **Inicialização do Banco de Dados e Servidor**:
   - O TypeORM foi configurado para conectar ao banco de dados SQLite local (`database.sqlite`) com sincronização automática de entidades (`synchronize: true`).
   - Ao iniciar, o servidor exibiu com sucesso as mensagens:
     - `Banco de dados local (SQLite) conectado com sucesso!`
     - `Servidor da oficina rodando na porta 3000!`

4. **Mapeamento de Rotas e Testes**:
   - Foi identificado o arquivo `Testes_Oficina.json`, que contém uma **Coleção do Postman** configurada com todas as rotas da aplicação para facilitar a validação.

---

## 🚀 Como Executar a Aplicação

Siga os passos abaixo para rodar o projeto localmente em sua máquina.

### Pré-requisitos
- Ter o **Node.js** instalado (versão 16 ou superior recomendada).

### 1. Instalar as Dependências
Abra o terminal na pasta raiz do projeto e instale todos os pacotes necessários:
```bash
npm install
```

### 2. Executar o Servidor

#### No Windows (Prompt de Comando - CMD)
Se você estiver utilizando o CMD, execute:
```cmd
npm run dev
```

#### No Windows (PowerShell - ignorando restrições de script)
Se você estiver utilizando o PowerShell e receber um erro de permissão, execute o comando com bypass:
```powershell
powershell -ExecutionPolicy Bypass -Command "npm run dev"
```

#### No Linux / macOS / Git Bash
```bash
npm run dev
```

O terminal deverá exibir:
```text
Banco de dados local (SQLite) conectado com sucesso!
Servidor da oficina rodando na porta 3000!
```

---

## 📖 Documentação Interativa (Swagger UI)

A API possui documentação e ambiente de testes interativo utilizando **Swagger (OpenAPI 3.0)**. Com ele, você pode visualizar todos os schemas de requisição, exemplos de sucesso e de tratamento de erro, e testar todos os endpoints de forma 100% gráfica e direta pelo navegador.

* **URL do Swagger**: [http://localhost:3000/api-docs](http://localhost:3000/api-docs) (acesse com o servidor rodando).

---

## 📡 Testando as Rotas (Postman)

Você pode importar o arquivo `Testes_Oficina.json` diretamente no seu **Postman** ou **Insomnia** para testar as rotas da API.

As seguintes rotas estão disponíveis:

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| **POST** | `/oficina/entrada` | Registra a entrada simultânea de um cliente e seu respectivo veículo na oficina. |
| **GET** | `/clientes` | Lista todos os clientes cadastrados e seus veículos associados. |
| **PUT** | `/clientes/:id` | Atualiza os dados cadastrais (nome, telefone, cpf) de um cliente. |
| **DELETE** | `/clientes/:id` | Remove um cliente e remove também os seus veículos vinculados (deleção em cascata). |
| **GET** | `/veiculos` | Lista todos os veículos que estão no pátio da oficina. |
| **PATCH** | `/veiculos/:id/setor` | Altera o setor da oficina de um veículo específico (Ex: Mecânica, Pintura, Chapeação). |
| **PATCH** | `/veiculos/:id/foto` | Faz upload de arquivo de imagem (foto) e o associa ao veículo (Conceito A). |

> [!TIP]
> **Como testar o Upload de Foto no Postman**:
> 1. Selecione a requisição `11. [CONCEITO A] Upload de Imagem do Veículo`.
> 2. Vá na aba **Body** e selecione a opção **form-data**.
> 3. Na tabela de campos, passe o mouse sobre o campo `foto` (na coluna KEY), selecione o tipo **File** no menu suspenso (dropdown) à direita, clique em *Select Files* e selecione uma imagem de teste (`.jpg`, `.png`, etc.) no seu computador.
> 4. Clique em **Send**. O backend salvará a foto localmente e retornará a URL de acesso público.

---

## 🛡️ Regras de Negócio e Validações Implementadas (Conceito B & A)

A aplicação foi robustecida para garantir a integridade dos dados e o tratamento de erros em conformidade com as diretrizes de avaliação:

1. **Validação de Campos Obrigatórios (Erro 400)**: A rota `/oficina/entrada` valida detalhadamente a presença de `nome`, `cpf`, `placa`, `modelo` e `setorOficina`. Caso algum esteja ausente, retorna `400 (Bad Request)` explicitando quais campos faltam.
2. **Validação de Setores**: O `setorOficina` é restrito apenas a `"Mecânica"`, `"Pintura"` ou `"Chapeação"` tanto no cadastro de entrada quanto na alteração de setor.
3. **Placa Única**: Impede a inserção de veículos com placas duplicadas que já estejam no pátio da oficina.
4. **Clientes não Duplicados por CPF**: Se um cliente já existente (mesmo CPF) registrar um novo veículo, a API não cria um cliente duplicado; em vez disso, ela associa o novo veículo ao cadastro do cliente já existente.
5. **Mapeamento Many-to-One e Deleção em Cascata**: Um cliente pode ter múltiplos veículos. Ao deletar o cliente, todos os seus veículos são removidos simultaneamente do banco de dados (`onDelete: "CASCADE"`).
6. **Upload de Mídias (Conceito A)**: Suporte para upload de fotos de veículos via multipart/form-data. As imagens são armazenadas na pasta `/uploads` do servidor e expostas como arquivos estáticos publicamente.

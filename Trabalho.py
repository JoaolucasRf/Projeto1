import json

# Texto 
texto = "João da Silva - Rua A, 132; Maria dos Santos - Rua B, 225"

# Lista vazia
lista_pessoas = []

# PASSO 1
pessoas = texto.split(";")

# PASSO 2
for pessoa in pessoas:
    
    # PASSO 3
    partes = pessoa.split("-")
    
    nome = partes[0].strip() 
    
    resto = partes[1].strip()
    
    # PASSO 4
    endereco_completo = resto.split(",")
    rua = endereco_completo[0].strip()
    numero = endereco_completo[1].strip()
    
    # PASSO 5
    dados_pessoa = {
        "nome": nome,
        "endereco": rua,
        "numero": numero
    }
    
    lista_pessoas.append(dados_pessoa)

# PASSO 6
resultado_json = json.dumps(lista_pessoas, indent=4, ensure_ascii=False)

print(resultado_json)
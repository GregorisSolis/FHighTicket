# Gerador de Mini Ofertas

Este projeto consiste em um frontend simples em HTML/CSS/JavaScript e um backend em Node.js que se integra com a API Gemini para gerar scripts de vendas (mini ofertas) com base nas informações fornecidas pelo usuário.

## Pré-requisitos

Antes de começar, certifique-se de ter o seguinte instalado:

- **Node.js**: [Download e Instalação](https://nodejs.org/en/download/)

## Configuração

1. **Clone o repositório:**
  ```bash
    git clone https://github.com/GregorisSolis/FHighTicket
    cd FHighTicket
  ```
2. **Configurar Chave da API Google Gemini:**
  Você precisará de uma chave de API do Google Gemini. Se você não tiver uma, pode obtê-la no [Google AI Studio](https://aistudio.google.com/).
    Abra o arquivo `api.js` e substitua `"GOOOGLE_API_KEY"` pela sua chave de API real:



## Como Rodar o Projeto

1. **Iniciar o Backend:**
  Abra seu terminal na pasta raiz do projeto (`FHighTicket`) e execute o seguinte comando para iniciar o servidor Node.js:
    Você verá a mensagem: `Server is running on port 3000`
2. **Acessar o Frontend:**
  Abra o arquivo `index.html` em seu navegador web preferido (Google Chrome, Firefox, etc.). Você pode simplesmente arrastar e soltar o arquivo no navegador ou clicar duas vezes nele.



## Como Usar

1. No frontend, preencha os campos:
  - **Nome da oferta:** O nome da sua oferta.
  - **Resultado prometido:** O que sua oferta promete entregar ao público.
  - **Público:** Para quem é a sua oferta.
2. Clique no botão "Enviar".
3. O backend processará as informações e usará a API Gemini para gerar um script de vendas.
4. O script gerado será exibido na tela. Você pode clicar em "Limpar" para gerar uma nova oferta.



## Notas

- **Parte B - Bug com campo** `public` **vazio:** O endpoint `/api/send-info` esperava que o campo `public` fosse uma string válida. Caso o campo fosse enviado vazio, `null` ou `undefined`, a chamada `data.public.toLowerCase()` na linha 69 de `api.js` causava um erro de tipo (`TypeError`). Isso foi resolvido adicionando uma validação no início da função `processData` que verifica se todos os campos obrigatórios são strings não vazias antes de prosseguir com o processamento.
- **Parte C - Integração com Gemini:** Antes, a função `processData` chamava `createPrompt` e retornava o texto formatado direto como resposta da API. Para implementar a integração com o Gemini, foi necessário adicionar a constante `GOOOGLE_API_KEY` com a chave de API, criar a função `generateScript` que faz a chamada HTTP para a API do Google Gemini enviando o prompt com as instruções do copywriter, e alterar `processData` para chamar `generateScript` em vez de retornar o texto do `createPrompt` diretamente.


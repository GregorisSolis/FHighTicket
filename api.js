const http = require('http');
const MAX_BODY_SIZE = 2e6; //2MB
const GOOOGLE_API_KEY = "GOOOGLE_API_KEY"

const server = http.createServer((req, res) => {

    // CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        return res.end();
    }

    if (req.method === 'GET' && req.url === '/') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'Bem-vindo ao servidor!' }));
        return;
    }

    if (req.method === 'POST' && req.url === '/api/send-info') {

        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
            if (body.length > MAX_BODY_SIZE) {
                res.writeHead(413, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ message: 'Payload muito grande', error: true }));
                req.destroy();
                return;
            }
        });

        req.on('end', async () => {
            let response;

            try {
                const data = JSON.parse(body);
                response = await processData(data);
            } catch (error) {
                console.error('Erro ao processar os dados:', error);
                response = { message: 'Erro ao processar os dados!', code: 500, error: true, script: '' };
            }

            res.writeHead(response.code, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(response));
        });

        req.on('error', (error) => {
            console.error('Erro na requisição:', error);
            if (!res.headersSent) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ message: 'Erro na conexão', script: '', error: true }));
            }
        });

        return;
    }

    return res.writeHead(404, { 'Content-Type': 'application/json' }).end(JSON.stringify({ message: 'Rota não encontrada' }));

});

function createPrompt(data) {

    const publicValue = data.public.toLowerCase();

    const linhas = [
        "Oferta: " + data.offer_name,
        "Para quem é: " + publicValue,
        "O que você promete: " + data.promised_result,
    ];
    return linhas.join("\n");
}

async function generateScript(data) {
    const prompt = createPrompt(data);

    const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=` + GOOOGLE_API_KEY,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                contents: [
                    {
                        parts: [
                            {
                                text: ` Você é um copywriter. Escreva APENAS um roteiro de vendas. Regras obrigatórias: - Responda em no máximo 4 linhas. - Não use títulos. - Não use listas. - Não explique sua resposta. - Não escreva "Roteiro de vendas". - Retorne apenas o texto final. Dados: ${prompt} `
                            },
                        ],
                    },
                ],
            }),
        }
    );

    const json = await response.json();

    return json.candidates[0].content.parts[0].text;
}

async function processData(data) {
    if (
        typeof data.public !== 'string' || !data.public.trim() ||
        typeof data.offer_name !== 'string' || !data.offer_name.trim() ||
        typeof data.promised_result !== 'string' || !data.promised_result.trim()
    ) {
        return { message: 'Todos os campos são obrigatórios!', code: 400, error: true, script: '' };
    }

    try {
        const script = await generateScript(data);
        return { message: 'Roteiro gerado com sucesso!', code: 200, error: false, script };
    } catch (error) {
        console.error('Erro ao gerar roteiro com Gemini:', error);
        return { message: 'Erro ao gerar roteiro!', code: 500, error: true, script: '' };
    }
}

server.listen(3000, () => {
    console.log('Server is running on port 3000');
});
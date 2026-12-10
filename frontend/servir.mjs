// Servidor do frontend (só Node, sem instalar nada).
// Uso:  node servir.mjs        ->  http://localhost:5500
//
// Além de entregar os arquivos, ele repassa para a API Java (http://localhost:8080) tudo que começa com
// /api e as rotas do login (/oauth2, /login, /logout). Assim o navegador fala com UM endereço só:
// o cookie de login funciona e basta um túnel do ngrok (ngrok http 5500) para alguém de fora usar.
// Em produção, quem faz esse papel é o vercel.json (rewrites).
import { createServer, request } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const PORTA = 5500;
const API = { host: "localhost", port: 8080 };
const RAIZ = fileURLToPath(new URL(".", import.meta.url));
const TIPOS = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
};

function repassarParaApi(req, res) {
    const ida = request(
        { ...API, path: req.url, method: req.method, headers: { ...req.headers, host: `${API.host}:${API.port}` } },
        (volta) => {
            res.writeHead(volta.statusCode, volta.headers);
            volta.pipe(res);
        });
    ida.on("error", () => {
        res.writeHead(502, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ status: 502, mensagem: "A API Java não está rodando em localhost:8080." }));
    });
    req.pipe(ida);
}

createServer(async (req, res) => {
    if (["/api", "/oauth2/", "/login/", "/logout"].some((p) => req.url === p || req.url.startsWith(p.endsWith("/") ? p : p + "/") || req.url.startsWith(p + "?"))) {
        repassarParaApi(req, res);
        return;
    }
    const caminho = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const relativo = normalize(caminho === "/" ? "/index.html" : caminho).replace(/^([/\\])+/, "");
    if (relativo.startsWith("..")) {
        res.writeHead(403).end();
        return;
    }
    try {
        const arquivo = await readFile(join(RAIZ, relativo));
        res.writeHead(200, { "Content-Type": TIPOS[extname(relativo)] ?? "application/octet-stream" });
        res.end(arquivo);
    } catch {
        res.writeHead(404).end("Não encontrado");
    }
}).listen(PORTA, () => {
    console.log(`Frontend em http://localhost:${PORTA}  (a /api vai para http://${API.host}:${API.port})`);
    console.log(`Para compartilhar:  ngrok http ${PORTA}`);
});

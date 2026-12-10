import { API_URL } from "./config.js";

/** Lançado quando ninguém fez login (HTTP 401): o app mostra a tela "Entrar". */
export class NaoLogado extends Error {}

/**
 * O servidor grava o cookie XSRF-TOKEN; devolvemos o valor no cabeçalho X-XSRF-TOKEN
 * em todo POST/PUT/PATCH/DELETE. É a proteção contra CSRF (outro site enviando pedidos em seu nome).
 */
function tokenCsrf() {
    const cookie = document.cookie.split("; ").find((c) => c.startsWith("XSRF-TOKEN="));
    return cookie ? decodeURIComponent(cookie.slice("XSRF-TOKEN=".length)) : null;
}

/**
 * Todas as chamadas HTTP do frontend passam por aqui.
 * fetch() envia a requisição (com o cookie de login); a API responde com status + JSON.
 */
async function requisitar(metodo, caminho, corpo) {
    // O cabeçalho abaixo evita a página de aviso que o ngrok gratuito mostra a navegadores
    const opcoes = { method: metodo, headers: { "ngrok-skip-browser-warning": "1" }, credentials: "same-origin" };
    if (corpo !== undefined) {
        opcoes.headers["Content-Type"] = "application/json";
        opcoes.body = JSON.stringify(corpo);
    }
    const csrf = tokenCsrf();
    if (metodo !== "GET" && csrf) opcoes.headers["X-XSRF-TOKEN"] = csrf;

    let resposta;
    try {
        resposta = await fetch(caminho.startsWith("/logout") ? caminho : API_URL + caminho, opcoes);
    } catch {
        throw new Error("Não consegui falar com o servidor. Tente de novo em alguns segundos.");
    }

    if (resposta.status === 401) throw new NaoLogado("Faça login para continuar.");
    if (resposta.status === 204) return null;
    const dados = await resposta.json().catch(() => null);
    if (!resposta.ok) {
        throw new Error(dados?.mensagem ?? `Erro ${resposta.status}`);
    }
    return dados;
}

/** ?alunoId=3 quando o tutor escolheu um aluno; nada quando é o próprio aluno. */
const doAluno = (alunoId) => (alunoId ? `?alunoId=${alunoId}` : "");

export const api = {
    eu: () => requisitar("GET", "/eu"),
    sair: () => requisitar("POST", "/logout"),
    alunos: () => requisitar("GET", "/alunos"),
    cadastrarAluno: (email) => requisitar("POST", "/alunos", { email }),
    listarAulas: (alunoId) => requisitar("GET", `/aulas${doAluno(alunoId)}`),
    buscarAula: (id) => requisitar("GET", `/aulas/${id}`),
    criarAula: (aula, alunoId) => requisitar("POST", `/aulas${doAluno(alunoId)}`, aula),
    importarAula: (aula, alunoId) => requisitar("POST", `/aulas/importar${doAluno(alunoId)}`, aula),
    excluirAula: (id) => requisitar("DELETE", `/aulas/${id}`),
    avaliar: (topicoId, estrelas, comentario) =>
        requisitar("POST", `/topicos/${topicoId}/avaliacoes`, { estrelas, comentario }),
    comentar: (topicoId, comentario) =>
        requisitar("PATCH", `/topicos/${topicoId}/avaliacoes/ultima`, { comentario }),
    historico: (topicoId) => requisitar("GET", `/topicos/${topicoId}/avaliacoes`),
    painel: (alunoId) => requisitar("GET", `/painel${doAluno(alunoId)}`),
};

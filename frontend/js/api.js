import { API_URL } from "./config.js";

/**
 * Todas as chamadas HTTP do frontend passam por aqui.
 * fetch() envia a requisição; a API responde com status + JSON.
 */
async function requisitar(metodo, caminho, corpo) {
    // O cabeçalho abaixo evita a página de aviso que o ngrok gratuito mostra a navegadores
    const opcoes = { method: metodo, headers: { "ngrok-skip-browser-warning": "1" } };
    if (corpo !== undefined) {
        opcoes.headers["Content-Type"] = "application/json";
        opcoes.body = JSON.stringify(corpo);
    }

    let resposta;
    try {
        resposta = await fetch(API_URL + caminho, opcoes);
    } catch {
        throw new Error("Não consegui falar com o servidor. O node servir.mjs está rodando?");
    }

    if (resposta.status === 204) return null;
    const dados = await resposta.json().catch(() => null);
    if (!resposta.ok) {
        throw new Error(dados?.mensagem ?? `Erro ${resposta.status}`);
    }
    return dados;
}

export const api = {
    listarAulas: () => requisitar("GET", "/aulas"),
    buscarAula: (id) => requisitar("GET", `/aulas/${id}`),
    criarAula: (aula) => requisitar("POST", "/aulas", aula),
    importarAula: (aula) => requisitar("POST", "/aulas/importar", aula),
    excluirAula: (id) => requisitar("DELETE", `/aulas/${id}`),
    avaliar: (topicoId, estrelas, comentario) =>
        requisitar("POST", `/topicos/${topicoId}/avaliacoes`, { estrelas, comentario }),
    comentar: (topicoId, comentario) =>
        requisitar("PATCH", `/topicos/${topicoId}/avaliacoes/ultima`, { comentario }),
    historico: (topicoId) => requisitar("GET", `/topicos/${topicoId}/avaliacoes`),
    painel: () => requisitar("GET", "/painel"),
};

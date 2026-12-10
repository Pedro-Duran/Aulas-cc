import { api, NaoLogado } from "./api.js";
import { sessao } from "./sessao.js";
import { paginaListaAulas } from "./paginas/listaAulas.js";
import { paginaAula } from "./paginas/aula.js";
import { paginaPainel } from "./paginas/painel.js";
import { paginaGerenciar } from "./paginas/gerenciar.js";
import { paginaEntrar } from "./paginas/entrar.js";
import { esc, avisar } from "./util.js";

/**
 * Roteador simples baseado no "#" da URL:
 *   #/            -> lista de aulas
 *   #/aulas/1     -> página da aula 1
 *   #/painel      -> painel do tutor
 *   #/gerenciar   -> alunos e aulas (tutor)
 *   #/entrar      -> tela de login
 */
const rotas = [
    { padrao: /^#\/?$/, pagina: paginaListaAulas, menu: "aulas" },
    { padrao: /^#\/aulas\/(\d+)$/, pagina: paginaAula, menu: "aulas" },
    { padrao: /^#\/painel$/, pagina: paginaPainel, menu: "painel", soTutor: true },
    { padrao: /^#\/gerenciar$/, pagina: paginaGerenciar, menu: "gerenciar", soTutor: true },
];

/** Descobre quem está logado. Devolve false se ninguém está. */
async function carregarSessao() {
    try {
        sessao.usuario = await api.eu();
    } catch (e) {
        if (e instanceof NaoLogado) return false;
        throw e;
    }
    sessao.alunos = sessao.ehTutor() ? await api.alunos() : [];
    montarTopo();
    return true;
}

/** Menu, seletor de aluno (tutor) e botão Sair. */
export function montarTopo() {
    const tutor = sessao.ehTutor();
    document.querySelectorAll("[data-so-tutor]").forEach((a) => (a.hidden = !tutor));
    const u = sessao.usuario;
    const atual = sessao.alunoId();
    document.getElementById("usuario").innerHTML = `
        ${tutor ? `
            <label class="seletor-aluno">Aluno
                <select id="escolher-aluno">
                    ${sessao.alunos.map((a) => `<option value="${a.id}" ${a.id === atual ? "selected" : ""}>
                        ${esc(a.nome ?? a.email)}</option>`).join("") || `<option value="">nenhum</option>`}
                </select>
            </label>` : ""}
        ${u.fotoUrl ? `<img class="foto" src="${esc(u.fotoUrl)}" alt="" referrerpolicy="no-referrer">` : ""}
        <span class="nome">${esc(u.nome ?? u.email ?? "")}</span>
        <button type="button" id="sair">Sair</button>`;

    document.getElementById("escolher-aluno")?.addEventListener("change", (e) => {
        sessao.escolherAluno(e.target.value);
        // Uma aula é de um aluno só: ao trocar de aluno, volta para a lista
        if (location.hash.startsWith("#/aulas/")) location.hash = "#/";
        else navegar();
    });
    document.getElementById("sair").addEventListener("click", async () => {
        try { await api.sair(); } catch { /* já estava fora */ }
        location.hash = "#/";
        location.reload();
    });
}

async function navegar() {
    const hash = location.hash || "#/";
    const app = document.getElementById("app");

    if (!sessao.usuario) {
        document.body.classList.add("deslogado");
        paginaEntrar(app, hash.includes("erro"));
        return;
    }
    document.body.classList.remove("deslogado");

    const rota = rotas.find((r) => r.padrao.test(hash));
    document.querySelectorAll("nav a").forEach((a) =>
        a.classList.toggle("ativo", a.dataset.rota === rota?.menu));

    if (!rota || (rota.soTutor && !sessao.ehTutor())) {
        if (hash.startsWith("#/entrar")) { location.hash = "#/"; return; }
        app.innerHTML = `<p class="erro">Página não encontrada.</p>`;
        return;
    }
    app.innerHTML = `<p class="carregando">Carregando…</p>`;
    try {
        const parametros = hash.match(rota.padrao).slice(1);
        await rota.pagina(app, ...parametros);
    } catch (e) {
        if (e instanceof NaoLogado) {
            // A sessão expirou no meio do uso
            sessao.usuario = null;
            avisar("Sua sessão expirou. Entre de novo.", "erro");
            navegar();
            return;
        }
        app.innerHTML = `<div class="erro"><strong>Algo deu errado.</strong><p>${esc(e.message)}</p></div>`;
    }
    window.scrollTo(0, 0);
}

/** Recarrega a lista de alunos (depois que o tutor cadastra um). */
export async function atualizarAlunos() {
    sessao.alunos = await api.alunos();
    montarTopo();
}

window.addEventListener("hashchange", navegar);

(async () => {
    const app = document.getElementById("app");
    app.innerHTML = `<p class="carregando">Conectando ao servidor… (o primeiro acesso pode levar até 1 minuto)</p>`;
    try {
        await carregarSessao();
    } catch (e) {
        app.innerHTML = `<div class="erro"><strong>Não consegui falar com o servidor.</strong><p>${esc(e.message)}</p></div>`;
        return;
    }
    navegar();
})();

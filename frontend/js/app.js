import { paginaListaAulas } from "./paginas/listaAulas.js";
import { paginaAula } from "./paginas/aula.js";
import { paginaPainel } from "./paginas/painel.js";
import { paginaGerenciar } from "./paginas/gerenciar.js";
import { esc } from "./util.js";

/**
 * Roteador simples baseado no "#" da URL:
 *   #/            -> lista de aulas
 *   #/aulas/1     -> página da aula 1
 *   #/painel      -> painel do tutor
 *   #/gerenciar   -> cadastrar e excluir aulas
 */
const rotas = [
    { padrao: /^#\/?$/, pagina: paginaListaAulas, menu: "aulas" },
    { padrao: /^#\/aulas\/(\d+)$/, pagina: paginaAula, menu: "aulas" },
    { padrao: /^#\/painel$/, pagina: paginaPainel, menu: "painel" },
    { padrao: /^#\/gerenciar$/, pagina: paginaGerenciar, menu: "gerenciar" },
];

async function navegar() {
    const hash = location.hash || "#/";
    const app = document.getElementById("app");
    const rota = rotas.find((r) => r.padrao.test(hash));

    document.querySelectorAll("nav a").forEach((a) =>
        a.classList.toggle("ativo", a.dataset.rota === rota?.menu));

    if (!rota) {
        app.innerHTML = `<p class="erro">Página não encontrada.</p>`;
        return;
    }
    app.innerHTML = `<p class="carregando">Carregando…</p>`;
    try {
        const parametros = hash.match(rota.padrao).slice(1);
        await rota.pagina(app, ...parametros);
    } catch (e) {
        app.innerHTML = `<div class="erro"><strong>Algo deu errado.</strong><p>${esc(e.message)}</p></div>`;
    }
    window.scrollTo(0, 0);
}

window.addEventListener("hashchange", navegar);
navegar();

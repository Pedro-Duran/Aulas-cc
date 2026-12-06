import { api } from "../api.js";
import { esc, formatarData } from "../util.js";
import { barraMedia } from "../componentes/termometro.js";

export async function paginaListaAulas(app) {
    const aulas = await api.listarAulas();

    if (aulas.length === 0) {
        app.innerHTML = `<p class="vazio">Nenhuma aula cadastrada ainda. Vá em <a href="#/gerenciar">Gerenciar</a>.</p>`;
        return;
    }

    app.innerHTML = `
        <h1 class="titulo-pagina">Aulas</h1>
        <ol class="lista-aulas">
            ${aulas.map((a) => `
                <li>
                    <a class="cartao-aula" href="#/aulas/${a.id}">
                        <span class="numero">Aula ${a.numero}</span>
                        <h2>${esc(a.titulo)}</h2>
                        ${a.data ? `<span class="data">${formatarData(a.data)}</span>` : ""}
                        <p>${esc(a.resumo ?? "")}</p>
                        <div class="progresso">
                            <span>${a.topicosAvaliados} de ${a.totalTopicos} tópicos avaliados</span>
                            ${barraMedia(a.mediaEstrelas)}
                        </div>
                    </a>
                </li>`).join("")}
        </ol>`;
}

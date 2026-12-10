import { api } from "../api.js";
import { esc, formatarData } from "../util.js";
import { barraMedia } from "../componentes/termometro.js";
import { sessao } from "../sessao.js";

export async function paginaListaAulas(app) {
    const tutor = sessao.ehTutor();
    const alunoId = sessao.alunoId();
    if (tutor && !alunoId) {
        app.innerHTML = `<p class="vazio">Nenhum aluno ainda. Cadastre o primeiro em <a href="#/gerenciar">Gerenciar</a>.</p>`;
        return;
    }
    const aulas = await api.listarAulas(alunoId);
    const aluno = sessao.alunos.find((a) => a.id === alunoId);

    if (aulas.length === 0) {
        app.innerHTML = tutor
            ? `<p class="vazio">${esc(aluno?.nome ?? aluno?.email ?? "Este aluno")} ainda não tem aulas. Vá em <a href="#/gerenciar">Gerenciar</a>.</p>`
            : `<p class="vazio">Você ainda não tem aulas. Assim que o seu tutor preparar a primeira, ela aparece aqui.</p>`;
        return;
    }

    app.innerHTML = `
        <h1 class="titulo-pagina">${tutor ? `Aulas de ${esc(aluno?.nome ?? aluno?.email ?? "")}` : "Suas aulas"}</h1>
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

import { api } from "../api.js";
import { esc, formatarData, corDaNota } from "../util.js";
import { renderizarMarkdown } from "../markdown.js";
import { htmlTermometro, ativarTermometros, barraMedia } from "../componentes/termometro.js";
import { sessao } from "../sessao.js";

// As páginas interativas (iframes) avisam a própria altura; o iframe cresce para caber, sem barra de rolagem.
window.addEventListener("message", (e) => {
    const altura = e.data?.aulasccAltura;
    if (typeof altura !== "number") return;
    for (const iframe of document.querySelectorAll(".interativo iframe")) {
        if (iframe.contentWindow === e.source) iframe.style.height = `${Math.min(altura + 4, 4000)}px`;
    }
});

export async function paginaAula(app, id) {
    const aula = await api.buscarAula(id);
    // Só o próprio aluno marca as estrelas; o tutor vê as notas sem poder mudar
    const somenteLeitura = aula.alunoId !== sessao.usuario.id;

    app.innerHTML = `
        <div class="layout-aula">
            <aside class="indice">
                <a class="voltar" href="#/">← Todas as aulas</a>
                <h4>Seções</h4>
                <ol>
                    ${aula.secoes.map((s) => `
                        <li><a href="#secao-${s.id}" data-ir="secao-${s.id}">
                            <span class="ponto" data-secao-ponto="${s.id}" style="background:${corDaNota(s.mediaEstrelas)}"></span>
                            ${esc(s.titulo)}
                        </a></li>`).join("")}
                </ol>
            </aside>

            <article>
                <header class="cabecalho-aula">
                    <span class="numero">Aula ${aula.numero}${aula.data ? " · " + formatarData(aula.data) : ""}</span>
                    <h1>${esc(aula.titulo)}</h1>
                    ${aula.resumo ? `<p class="resumo">${esc(aula.resumo)}</p>` : ""}
                    ${somenteLeitura
                        ? `<p class="instrucao">Você está vendo a aula de <strong>${esc(aula.alunoNome ?? "um aluno")}</strong>.
                           As estrelas são as notas dele; só ele pode mudá-las.</p>`
                        : `<p class="instrucao">Ao fim de cada seção, marque de 0 a 5 estrelas o quanto você entendeu cada tópico.
                           Seja sincero: a nota serve para planejar as próximas aulas, não para te avaliar.</p>`}
                </header>

                ${aula.secoes.map((s) => `
                    <section class="secao" id="secao-${s.id}" data-secao="${s.id}">
                        <h2>${esc(s.titulo)}</h2>
                        <div class="texto">${renderizarMarkdown(s.conteudo)}</div>
                        ${s.referencias ? `
                            <details class="referencias">
                                <summary>Onde está no livro</summary>
                                <div class="texto">${renderizarMarkdown(s.referencias)}</div>
                            </details>` : ""}
                        ${s.topicos.length ? htmlTermometro(s, somenteLeitura) : ""}
                    </section>`).join("")}
            </article>
        </div>`;

    // O "#" já é usado pelo roteador, então a rolagem até a seção é feita à mão
    app.querySelectorAll("[data-ir]").forEach((link) =>
        link.addEventListener("click", (e) => {
            e.preventDefault();
            document.getElementById(link.dataset.ir).scrollIntoView({ behavior: "smooth" });
        }));

    if (!somenteLeitura) ativarTermometros(app, () => atualizarMedias(app, id));
}

/** Depois de cada avaliação, busca a aula de novo e atualiza só as médias. */
async function atualizarMedias(app, id) {
    const aula = await api.buscarAula(id);
    for (const s of aula.secoes) {
        const barra = app.querySelector(`[data-secao="${s.id}"] .barra-media`);
        if (barra) barra.outerHTML = barraMedia(s.mediaEstrelas);
        const ponto = app.querySelector(`[data-secao-ponto="${s.id}"]`);
        if (ponto) ponto.style.background = corDaNota(s.mediaEstrelas);
    }
}

import { api } from "../api.js";
import { avisar, esc, corDaNota } from "../util.js";

const LEGENDA = [
    "Não entendi nada",
    "Reconheço o nome, mas não sei explicar",
    "Entendo quando explicam, mas não consigo repetir",
    "Consigo explicar com minhas palavras",
    "Consigo aplicar num exemplo novo",
    "Consigo ensinar para outra pessoa",
];

/** HTML do termômetro de uma seção: uma linha por tópico, com 0 a 5 estrelas. */
export function htmlTermometro(secao, somenteLeitura = false) {
    const travar = somenteLeitura ? "disabled" : "";
    const linhas = secao.topicos.map((t) => `
        <li class="topico" data-topico="${t.id}" data-nota="${t.ultimaNota ?? ""}">
            <div class="topico-titulo">${esc(t.titulo)}</div>
            <div class="estrelas" role="radiogroup" aria-label="Entendimento de ${esc(t.titulo)}">
                <button type="button" class="zero ${t.ultimaNota === 0 ? "acesa" : ""}" ${travar} data-valor="0" title="0 — ${LEGENDA[0]}" aria-label="0 estrelas">0</button>
                ${[1, 2, 3, 4, 5].map((n) => `
                    <button type="button" class="estrela ${t.ultimaNota != null && n <= t.ultimaNota ? "acesa" : ""}" ${travar} data-valor="${n}" title="${n} — ${LEGENDA[n]}" aria-label="${n} estrela(s)">★</button>
                `).join("")}
            </div>
            <div class="legenda">${t.ultimaNota != null ? esc(LEGENDA[t.ultimaNota]) : "Ainda não avaliado"}</div>
            <div class="comentario">
                <input type="text" maxlength="500" placeholder="Algo que ficou confuso? (opcional)" ${travar}
                       value="${esc(t.ultimoComentario ?? "")}">
                ${somenteLeitura ? "" : `<button type="button" class="salvar-comentario">Enviar</button>`}
            </div>
        </li>`).join("");

    return `
        <div class="termometro ${somenteLeitura ? "somente-leitura" : ""}">
            <div class="termometro-topo">
                <h3>Termômetro</h3>
                ${barraMedia(secao.mediaEstrelas)}
            </div>
            <ul class="topicos">${linhas}</ul>
        </div>`;
}

export function barraMedia(media) {
    // nota 0 ainda aparece como um traço vermelho, para não parecer "sem dados"
    const pct = media == null ? 0 : Math.max((media / 5) * 100, 3);
    return `
        <div class="barra-media" title="${media == null ? "sem avaliações" : "média " + media}">
            <div class="barra"><span style="width:${pct}%;background:${corDaNota(media)}"></span></div>
            <small>${media == null ? "—" : media.toFixed(1)}</small>
        </div>`;
}

/** Liga os cliques. aoAvaliar é chamado depois de salvar (para atualizar médias). */
export function ativarTermometros(raiz, aoAvaliar) {
    raiz.querySelectorAll(".topico").forEach((li) => {
        pintar(li, li.dataset.nota === "" ? null : Number(li.dataset.nota));

        li.querySelectorAll(".estrelas button").forEach((botao) => {
            botao.addEventListener("mouseenter", () => pintar(li, Number(botao.dataset.valor), true));
            botao.addEventListener("click", () => enviar(li, Number(botao.dataset.valor), aoAvaliar));
        });
        li.querySelector(".estrelas").addEventListener("mouseleave", () =>
            pintar(li, li.dataset.nota === "" ? null : Number(li.dataset.nota)));

        li.querySelector(".salvar-comentario").addEventListener("click", async () => {
            const comentario = li.querySelector(".comentario input").value.trim() || null;
            try {
                await api.comentar(Number(li.dataset.topico), comentario);
                avisar("Comentário salvo");
            } catch (e) {
                avisar(e.message, "erro");
            }
        });
    });
}

async function enviar(li, estrelas, aoAvaliar) {
    const comentario = li.querySelector(".comentario input").value.trim() || null;
    try {
        await api.avaliar(Number(li.dataset.topico), estrelas, comentario);
        li.dataset.nota = String(estrelas);
        pintar(li, estrelas);
        li.querySelector(".legenda").textContent = LEGENDA[estrelas];
        li.classList.add("avaliado");
        avisar(`Salvo: ${estrelas} estrela(s)`);
        aoAvaliar?.();
    } catch (e) {
        avisar(e.message, "erro");
    }
}

function pintar(li, nota, previa = false) {
    li.classList.toggle("previa", previa);
    li.querySelectorAll(".estrela").forEach((b) =>
        b.classList.toggle("acesa", nota != null && Number(b.dataset.valor) <= nota));
    li.querySelector(".zero").classList.toggle("acesa", nota === 0);
}

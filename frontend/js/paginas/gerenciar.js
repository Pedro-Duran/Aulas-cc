import { api } from "../api.js";
import { esc, avisar } from "../util.js";

const MODELO = {
    numero: 2,
    titulo: "Título da aula",
    data: "2026-12-09",
    resumo: "Uma frase sobre o que a aula cobre.",
    secoes: [
        {
            titulo: "1. Primeira seção",
            conteudo: "Texto em **Markdown**.\n\n- item\n- item",
            topicos: [
                { titulo: "Tópico que o aluno vai avaliar", dicaDiagnostico: "Se a nota for baixa, investigar..." },
            ],
        },
    ],
};

export async function paginaGerenciar(app) {
    const aulas = await api.listarAulas();

    app.innerHTML = `
        <h1 class="titulo-pagina">Gerenciar aulas</h1>

        <section class="bloco">
            <h2>Aulas cadastradas</h2>
            <ul class="lista-gerenciar">
                ${aulas.map((a) => `
                    <li>
                        <span><strong>Aula ${a.numero}</strong> — ${esc(a.titulo)}</span>
                        <button type="button" class="perigo" data-excluir="${a.id}">Excluir</button>
                    </li>`).join("") || "<li>Nenhuma.</li>"}
            </ul>
        </section>

        <section class="bloco">
            <h2>Nova aula a partir de JSON</h2>
            <p>Cole a aula inteira (seções e tópicos). Ela vai para <code>POST /api/aulas/importar</code>.</p>
            <textarea id="json-aula" spellcheck="false">${esc(JSON.stringify(MODELO, null, 2))}</textarea>
            <button type="button" id="importar">Importar aula</button>
        </section>`;

    app.querySelector("#importar").addEventListener("click", async () => {
        let dados;
        try {
            dados = JSON.parse(app.querySelector("#json-aula").value);
        } catch {
            avisar("O texto não é um JSON válido.", "erro");
            return;
        }
        try {
            const criada = await api.importarAula(dados);
            avisar(`Aula ${criada.numero} criada.`);
            location.hash = `#/aulas/${criada.id}`;
        } catch (e) {
            avisar(e.message, "erro");
        }
    });

    app.querySelectorAll("[data-excluir]").forEach((botao) =>
        botao.addEventListener("click", async () => {
            const li = botao.closest("li");
            if (botao.dataset.confirmar !== "sim") {
                botao.dataset.confirmar = "sim";
                botao.textContent = "Clique de novo para apagar (inclui as avaliações)";
                return;
            }
            try {
                await api.excluirAula(botao.dataset.excluir);
                li.remove();
                avisar("Aula excluída.");
            } catch (e) {
                avisar(e.message, "erro");
            }
        }));
}

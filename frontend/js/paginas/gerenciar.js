import { api } from "../api.js";
import { esc, avisar } from "../util.js";
import { sessao } from "../sessao.js";
import { atualizarAlunos } from "../app.js";

const MODELO = {
    numero: 1,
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
    const alunoId = sessao.alunoId();
    const aluno = sessao.alunos.find((a) => a.id === alunoId);
    const aulas = alunoId ? await api.listarAulas(alunoId) : [];
    const modelo = { ...MODELO, numero: Math.max(0, ...aulas.map((a) => a.numero)) + 1 };

    app.innerHTML = `
        <h1 class="titulo-pagina">Gerenciar</h1>

        <section class="bloco">
            <h2>Alunos</h2>
            <p>Cadastre o aluno pelo e-mail da conta Google ou GitHub dele. Você já pode preparar as aulas;
               quando ele entrar pela primeira vez com esse e-mail, encontra tudo pronto.
               Quem entra sem estar cadastrado também vira aluno, com a lista vazia.</p>
            <ul class="lista-gerenciar">
                ${sessao.alunos.map((a) => `
                    <li>
                        <span><strong>${esc(a.nome ?? "(ainda não entrou)")}</strong> — ${esc(a.email ?? "sem e-mail")}</span>
                        <span class="etiqueta ${a.jaEntrou ? "ok" : ""}">${a.jaEntrou ? "já entrou" : "aguardando 1º login"}</span>
                    </li>`).join("") || "<li>Nenhum aluno ainda.</li>"}
            </ul>
            <form id="novo-aluno" class="linha-form">
                <input type="email" required placeholder="email-do-aluno@gmail.com" autocomplete="off">
                <button type="submit">Cadastrar aluno</button>
            </form>
        </section>

        ${aluno ? `
        <section class="bloco">
            <h2>Aulas de ${esc(aluno.nome ?? aluno.email)}</h2>
            <p class="dica-pequena">Para gerenciar outro aluno, troque no seletor "Aluno" no topo.</p>
            <ul class="lista-gerenciar">
                ${aulas.map((a) => `
                    <li>
                        <span><strong>Aula ${a.numero}</strong> — ${esc(a.titulo)}</span>
                        <button type="button" class="perigo" data-excluir="${a.id}">Excluir</button>
                    </li>`).join("") || "<li>Nenhuma.</li>"}
            </ul>
        </section>

        <section class="bloco">
            <h2>Nova aula para ${esc(aluno.nome ?? aluno.email)}, a partir de JSON</h2>
            <p>Cole a aula inteira (seções e tópicos). Ela vai para <code>POST /api/aulas/importar?alunoId=${aluno.id}</code>.</p>
            <textarea id="json-aula" spellcheck="false">${esc(JSON.stringify(modelo, null, 2))}</textarea>
            <button type="button" id="importar">Importar aula</button>
        </section>` : ""}`;

    app.querySelector("#novo-aluno").addEventListener("submit", async (e) => {
        e.preventDefault();
        const campo = e.target.querySelector("input");
        try {
            const novo = await api.cadastrarAluno(campo.value);
            sessao.escolherAluno(novo.id);
            await atualizarAlunos();
            avisar("Aluno cadastrado.");
            paginaGerenciar(app);
        } catch (erro) {
            avisar(erro.message, "erro");
        }
    });

    app.querySelector("#importar")?.addEventListener("click", async () => {
        let dados;
        try {
            dados = JSON.parse(app.querySelector("#json-aula").value);
        } catch {
            avisar("O texto não é um JSON válido.", "erro");
            return;
        }
        try {
            const criada = await api.importarAula(dados, alunoId);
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

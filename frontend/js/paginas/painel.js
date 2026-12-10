import { api } from "../api.js";
import { esc, textoEstrelas, corDaNota, formatarDataHora } from "../util.js";
import { sessao } from "../sessao.js";

export async function paginaPainel(app) {
    const alunoId = sessao.alunoId();
    if (!alunoId) {
        app.innerHTML = `<p class="vazio">Nenhum aluno ainda. Cadastre o primeiro em <a href="#/gerenciar">Gerenciar</a>.</p>`;
        return;
    }
    const aluno = sessao.alunos.find((a) => a.id === alunoId);
    const itens = await api.painel(alunoId);
    const avaliados = itens.filter((i) => i.ultimaNota != null);
    const media = avaliados.length
        ? avaliados.reduce((s, i) => s + i.ultimaNota, 0) / avaliados.length : null;
    const atencao = avaliados.filter((i) => i.ultimaNota <= 2);

    app.innerHTML = `
        <h1 class="titulo-pagina">Painel do tutor · ${esc(aluno?.nome ?? aluno?.email ?? "")}</h1>
        <p class="subtitulo">Tópicos ordenados da nota mais baixa para a mais alta. A dica diz que lacuna investigar.</p>

        <div class="numeros">
            <div><strong>${avaliados.length}<small>/${itens.length}</small></strong><span>tópicos avaliados</span></div>
            <div><strong style="color:${corDaNota(media)}">${media == null ? "—" : media.toFixed(1)}</strong><span>média das últimas notas</span></div>
            <div><strong style="color:var(--nota-baixa)">${atencao.length}</strong><span>tópicos com nota ≤ 2</span></div>
        </div>

        <div class="filtros">
            <label><input type="checkbox" id="so-atencao"> Só nota ≤ 2</label>
            <label><input type="checkbox" id="esconder-sem-nota" checked> Esconder não avaliados</label>
        </div>

        <table class="tabela-painel">
            <thead><tr>
                <th>Última nota</th><th>Tópico</th><th>Evolução</th><th>Dica de diagnóstico</th>
            </tr></thead>
            <tbody>
                ${itens.map((i) => `
                    <tr data-nota="${i.ultimaNota ?? ""}" data-topico="${i.topicoId}">
                        <td class="nota" style="color:${corDaNota(i.ultimaNota)}">${textoEstrelas(i.ultimaNota)}</td>
                        <td>
                            <strong>${esc(i.topicoTitulo)}</strong>
                            <div class="onde"><a href="#/aulas/${i.aulaId}">Aula ${i.aulaNumero}</a> · ${esc(i.secaoTitulo)}</div>
                        </td>
                        <td class="evolucao">
                            ${i.totalAvaliacoes > 1 ? `${i.primeiraNota} → ${i.ultimaNota}` : i.totalAvaliacoes === 1 ? "1 avaliação" : "—"}
                            ${i.totalAvaliacoes > 0 ? `<button type="button" class="ver-historico">histórico</button>` : ""}
                            <div class="historico"></div>
                        </td>
                        <td class="dica">${esc(i.dicaDiagnostico ?? "")}</td>
                    </tr>`).join("")}
            </tbody>
        </table>`;

    const soAtencao = app.querySelector("#so-atencao");
    const esconder = app.querySelector("#esconder-sem-nota");
    const filtrar = () => app.querySelectorAll("tbody tr").forEach((tr) => {
        const nota = tr.dataset.nota === "" ? null : Number(tr.dataset.nota);
        const visivel = !(esconder.checked && nota == null) && !(soAtencao.checked && (nota == null || nota > 2));
        tr.hidden = !visivel;
    });
    soAtencao.addEventListener("change", filtrar);
    esconder.addEventListener("change", filtrar);
    filtrar();

    app.querySelectorAll(".ver-historico").forEach((botao) =>
        botao.addEventListener("click", async () => {
            const tr = botao.closest("tr");
            const caixa = tr.querySelector(".historico");
            if (caixa.innerHTML) { caixa.innerHTML = ""; return; }
            const historico = await api.historico(tr.dataset.topico);
            caixa.innerHTML = `<ul>${historico.map((h) => `
                <li><span style="color:${corDaNota(h.estrelas)}">${textoEstrelas(h.estrelas)}</span>
                    <small>${formatarDataHora(h.criadoEm)}</small>
                    ${h.comentario ? `<em>“${esc(h.comentario)}”</em>` : ""}</li>`).join("")}</ul>`;
        }));
}

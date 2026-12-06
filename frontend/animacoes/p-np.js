// P, NP e NP-completo
(function () {
    const { W, C, txt, ret, circ, caixa, caminho, prog, lin, aparece, lerp, seta, linha, cenaTitulo, iniciar } = M;

    const classeP = {
        titulo: "P: fácil de resolver", dur: 13,
        legendas: [
            [0, "P é a classe dos problemas que um computador resolve rápido: em tempo polinomial, como n, n² ou n³."],
            [7, "Ordenar uma lista, buscar num dicionário, achar o caminho mais curto num mapa: tudo isso está em P."],
        ],
        desenhar(t) {
            const ex = [
                ["Ordenar uma lista", "O(n log n)"],
                ["Busca binária", "O(log n)"],
                ["Caminho mais curto (Dijkstra)", "O(n²)"],
            ];
            let s = circ(270, 360, 150, { fill: C.azul, op: 0.15 * aparece(t, 0.3) }) + circ(270, 360, 150, { stroke: C.azul, sw: 4, op: aparece(t, 0.3) });
            s += txt(270, 395, "P", { size: 120, peso: 700, ancora: "middle", cor: C.azul, op: aparece(t, 0.3) });
            s += txt(520, 200, "Fácil de RESOLVER", { size: 40, peso: 700, op: aparece(t, 1) });
            s += txt(520, 245, "tempo polinomial: n, n², n³…", { size: 24, cor: C.suave, op: aparece(t, 1.5) });
            ex.forEach(([a, b], i) => {
                const o = aparece(t, 7 + i * 0.9), y = 330 + i * 80;
                s += ret(520, y - 40, 640, 62, { fill: C.painel, stroke: C.borda, op: o });
                s += txt(545, y, a, { size: 24, op: o }) + txt(1140, y, b, { size: 22, ancora: "end", mono: true, cor: C.azul, op: o });
            });
            return s;
        },
    };

    // Sudoku 4x4 já resolvido
    const SUD = [[1, 2, 3, 4], [3, 4, 1, 2], [2, 1, 4, 3], [4, 3, 2, 1]];
    const SX = 150, SY = 170, CEL = 95;
    const regioes = [];
    for (let i = 0; i < 4; i++) regioes.push({ tipo: "Linhas", x: SX, y: SY + i * CEL, w: 4 * CEL, h: CEL });
    for (let i = 0; i < 4; i++) regioes.push({ tipo: "Colunas", x: SX + i * CEL, y: SY, w: CEL, h: 4 * CEL });
    for (let i = 0; i < 4; i++) regioes.push({ tipo: "Quadrados", x: SX + (i % 2) * 2 * CEL, y: SY + Math.floor(i / 2) * 2 * CEL, w: 2 * CEL, h: 2 * CEL });
    const CHK0 = 2, CHK = 0.6;

    const classeNP = {
        titulo: "NP: fácil de conferir", dur: 17,
        legendas: [
            [0, "NP é a classe dos problemas em que, se alguém te entregar uma resposta, você consegue CONFERIR rápido."],
            [6, "No Sudoku, conferir é só olhar linhas, colunas e quadrados. Resolver um Sudoku gigante é outra história."],
            [11.5, "Outros exemplos: no caixeiro-viajante e na mochila, conferir uma resposta proposta também é fácil."],
        ],
        desenhar(t) {
            let s = "";
            for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
                s += ret(SX + c * CEL, SY + r * CEL, CEL, CEL, { fill: "#20242c", stroke: C.borda, rx: 0, sw: 1 });
                s += txt(SX + c * CEL + CEL / 2, SY + r * CEL + 62, SUD[r][c], { size: 44, peso: 600, ancora: "middle", mono: true });
            }
            s += ret(SX, SY, 4 * CEL, 4 * CEL, { stroke: C.texto, sw: 3, rx: 0 });
            s += linha(SX + 2 * CEL, SY, SX + 2 * CEL, SY + 4 * CEL, { cor: C.texto, sw: 3 }) + linha(SX, SY + 2 * CEL, SX + 4 * CEL, SY + 2 * CEL, { cor: C.texto, sw: 3 });
            const k = Math.floor((t - CHK0) / CHK);
            if (k >= 0 && k < regioes.length) {
                const g = regioes[k];
                s += ret(g.x, g.y, g.w, g.h, { fill: C.verde, op: 0.22, rx: 0 }) + ret(g.x, g.y, g.w, g.h, { stroke: C.verde, sw: 4, rx: 0 });
            }
            const feitos = (tipo) => regioes.filter((g, i) => g.tipo === tipo && i < k + 1 && t >= CHK0).length;
            s += txt(640, 200, "Resolver: pode ser difícil", { size: 30, peso: 700, cor: C.vermelho, op: aparece(t, 0.3) });
            s += txt(640, 255, "Conferir uma resposta: rápido", { size: 30, peso: 700, cor: C.verde, op: aparece(t, 1.2) });
            ["Linhas", "Colunas", "Quadrados"].forEach((tipo, i) => {
                const n = Math.min(4, feitos(tipo));
                s += txt(660, 330 + i * 45, `${n === 4 ? "✓" : "…"} ${tipo}: ${n}/4`, { size: 26, mono: true, cor: n === 4 ? C.verde : C.suave, op: aparece(t, CHK0) });
            });
            s += txt(640, 540, "Também em NP: caixeiro-viajante, mochila 0/1", { size: 24, cor: C.suave, op: aparece(t, 11.5) });
            return s;
        },
    };

    const diagrama = {
        titulo: "P está dentro de NP", dur: 15,
        legendas: [
            [0, "Todo problema de P também está em NP: se dá para resolver rápido, dá para conferir rápido."],
            [6, "A grande pergunta é: P é igual a NP? Todo problema fácil de conferir também é fácil de resolver?"],
            [11, "Ninguém sabe. É um dos Problemas do Milênio, com prêmio de 1 milhão de dólares. A maioria acredita que não."],
        ],
        desenhar(t) {
            const oNP = aparece(t, 0.3), oP = aparece(t, 1.5), oC = aparece(t, 3.5);
            let s = txt(W / 2, 95, "Como os pesquisadores acreditam que seja (P ≠ NP)", { size: 24, cor: C.suave, ancora: "middle", op: oNP });
            s += `<ellipse cx="560" cy="385" rx="400" ry="220" fill="${C.roxo}" fill-opacity="${0.10 * oNP}" stroke="${C.roxo}" stroke-width="3" opacity="${oNP}"/>`;
            s += txt(215, 235, "NP", { size: 48, peso: 700, cor: C.roxo, op: oNP });
            s += circ(380, 395, 130, { fill: C.azul, op: 0.18 * oP }) + circ(380, 395, 130, { stroke: C.azul, sw: 3, op: oP });
            s += txt(380, 330, "P", { size: 44, peso: 700, ancora: "middle", cor: C.azul, op: oP });
            ["ordenar", "busca binária", "Dijkstra"].forEach((e, i) => (s += txt(380, 385 + i * 34, e, { size: 22, ancora: "middle", op: oP })));
            s += `<ellipse cx="770" cy="385" rx="160" ry="135" fill="${C.vermelho}" fill-opacity="${0.16 * oC}" stroke="${C.vermelho}" stroke-width="3" opacity="${oC}"/>`;
            s += txt(770, 330, "NP-completo", { size: 30, peso: 700, ancora: "middle", cor: C.vermelho, op: oC });
            ["SAT", "caixeiro-viajante", "mochila 0/1"].forEach((e, i) => (s += txt(770, 380 + i * 34, e, { size: 22, ancora: "middle", op: oC })));
            const oq = aparece(t, 6);
            s += caixa(1000, 300, 240, 100, ["P = NP ?", "ninguém sabe"], { size: 26, op: oq, stroke: C.ambar, cor: C.ambar });
            s += txt(1120, 450, "prêmio: US$ 1 milhão", { size: 22, ancora: "middle", peso: 600, cor: C.ambar, op: aparece(t, 11) });
            return s;
        },
    };

    const nomes = ["SAT (lógica)", "Caixeiro-viajante", "Mochila 0/1", "Colorir mapas", "Sudoku gigante"];
    const completo = {
        titulo: "NP-completo: os mais difíceis de NP", dur: 16,
        legendas: [
            [0, "Os problemas NP-completos são os mais difíceis de NP."],
            [4.5, "Eles estão todos ligados: dá para transformar qualquer um deles em qualquer outro. Isso se chama redução."],
            [10.5, "Se alguém achar um algoritmo rápido para UM deles, todos os problemas de NP ficam rápidos. Até hoje, ninguém achou."],
        ],
        desenhar(t) {
            const cx = 640, cy = 390, R = 230;
            const pts = nomes.map((_, i) => {
                const a = -Math.PI / 2 + (i * 2 * Math.PI) / nomes.length;
                return [cx + R * Math.cos(a) * 1.35, cy + R * Math.sin(a)];
            });
            let s = txt(cx, cy - 8, "NP-completo", { size: 40, peso: 700, ancora: "middle", cor: C.vermelho, op: aparece(t, 0.3) });
            s += txt(cx, cy + 32, "\"todos equivalentes\"", { size: 22, ancora: "middle", cor: C.suave, op: aparece(t, 4.5) });
            // reduções: cada um aponta para o próximo
            pts.forEach(([x, y], i) => {
                const [x2, y2] = pts[(i + 1) % pts.length];
                const enc = (a, b, f) => a + (b - a) * f;
                s += seta(enc(x, x2, 0.3), enc(y, y2, 0.3), enc(x, x2, 0.7), enc(y, y2, 0.7), { p: prog(t, 4.5 + i * 0.6, 5.3 + i * 0.6), cor: C.ambar, sw: 3 });
            });
            pts.forEach(([x, y], i) => (s += caixa(x - 120, y - 32, 240, 64, nomes[i], { size: 22, op: aparece(t, 1 + i * 0.5), stroke: C.vermelho })));
            s += txt(cx, 110, "seta = redução (transformar um problema no outro)", { size: 20, ancora: "middle", cor: C.ambar, op: aparece(t, 6) });
            return s;
        },
    };

    const naPratica = {
        titulo: "O que fazer na prática", dur: 12,
        legendas: [
            [0, "Na prática: reconhecer que um problema é NP-completo economiza horas numa competição."],
            [5, "Se a entrada é pequena, força bruta resolve. Se não, usamos heurísticas: respostas boas e rápidas, nem sempre perfeitas."],
        ],
        desenhar(t) {
            const cards = [
                ["Entrada pequena", "força bruta / backtracking", C.verde],
                ["Números pequenos", "programação dinâmica", C.azul],
                ["Entrada grande", "heurística (ex.: guloso)", C.ambar],
            ];
            let s = txt(W / 2, 140, "É NP-completo? Escolha a estratégia:", { size: 38, peso: 700, ancora: "middle" });
            cards.forEach(([a, b, cor], i) => (s += caixa(100 + i * 370, 260, 340, 170, [a, b], { size: 23, stroke: cor, cor, op: aparece(t, 1 + i * 1.2) })));
            return s;
        },
    };

    const ponte = {
        titulo: "Próximo passo", dur: 7,
        legendas: [[0, "A heurística mais simples de todas é a gulosa: escolher sempre o que parece melhor agora."]],
        desenhar: (t) => txt(W / 2, 330, "Próximo vídeo:", { size: 30, cor: C.suave, ancora: "middle", op: aparece(t, 0.2) }) +
            txt(W / 2, 400, "Algoritmos gulosos", { size: 60, peso: 700, ancora: "middle", cor: C.ambar, op: aparece(t, 0.8) }),
    };

    iniciar({
        titulo: "P, NP e NP-completo",
        cenas: [cenaTitulo("P, NP e NP-completo", "O que é fácil, o que é difícil e o que ninguém sabe", 5), classeP, classeNP, diagrama, completo, naPratica, ponte],
    });
})();

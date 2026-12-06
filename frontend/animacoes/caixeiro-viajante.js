// O(n!): o problema do caixeiro-viajante
(function () {
    const { W, C, txt, ret, circ, caixa, caminho, prog, lin, aparece, lerp, num, seta, linha, cenaTitulo, iniciar } = M;
    const P = { A: [230, 230], B: [560, 170], C: [640, 430], D: [400, 580], E: [190, 470] };
    const KM = 0.5; // distâncias de exemplo: 1 px = 0,5 km
    const dist = (a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]) * KM;
    const total = (r) => r.reduce((s, c, i) => s + dist(c, r[(i + 1) % r.length]), 0);

    function permutacoes(xs) {
        if (xs.length <= 1) return [xs];
        return xs.flatMap((x, i) => permutacoes([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p]));
    }
    const ROTAS = permutacoes(["B", "C", "D", "E"]).map((p) => ["A", ...p]);
    const MELHOR = ROTAS.reduce((m, r) => (total(r) < total(m) ? r : m));

    function cidades(op = 1, destaque = null) {
        return Object.entries(P).map(([n, [x, y]]) =>
            circ(x, y, 22, { fill: n === destaque ? C.ambar : "#262a33", stroke: C.texto, sw: 2, op }) +
            txt(x, y + 8, n, { size: 22, peso: 700, ancora: "middle", op, cor: n === destaque ? "#1b1b1b" : C.texto })).join("");
    }
    function rota(r, o = {}) {
        const pts = [...r, r[0]].map((c) => P[c]);
        // p (0..1) desenha só uma parte da rota
        const p = o.p ?? 1, n = pts.length - 1, ate = p * n;
        let d = `M${pts[0][0]} ${pts[0][1]}`;
        for (let i = 0; i < n && i < ate; i++) {
            const f = Math.min(1, ate - i), [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
            d += `L${lerp(x1, x2, f)} ${lerp(y1, y2, f)}`;
        }
        return caminho(d, { cor: o.cor || C.azul, sw: o.sw || 4, op: o.op ?? 1, dash: o.dash });
    }
    const nomeRota = (r) => [...r, r[0]].join(" → ");

    const problema = {
        titulo: "O problema", dur: 12,
        legendas: [
            [0, "Um vendedor precisa visitar 5 cidades, passando uma vez em cada, e voltar para onde começou."],
            [6, "Ele quer a rota com a menor distância total. Parece fácil…"],
        ],
        desenhar(t) {
            return txt(780, 230, "Caixeiro-viajante", { size: 40, peso: 700, op: aparece(t, 0.3) }) +
                txt(780, 290, "Visitar todas as cidades uma vez", { size: 24, cor: C.suave, op: aparece(t, 1) }) +
                txt(780, 325, "e voltar ao ponto de partida.", { size: 24, cor: C.suave, op: aparece(t, 1) }) +
                txt(780, 400, "Qual é a rota mais curta?", { size: 28, peso: 600, cor: C.ambar, op: aparece(t, 6) }) +
                rota(["A", "D", "B", "E", "C"], { p: prog(t, 2.5, 6), cor: C.suave, sw: 3, op: 0.8 }) +
                cidades(aparece(t, 0, 1));
        },
    };

    const forca = {
        titulo: "Força bruta: testar todas", dur: 18,
        legendas: [
            [0, "O único jeito garantido que conhecemos: testar todas as rotas e ficar com a menor."],
            [6.5, "Começando em A, as outras 4 cidades podem vir em 24 ordens diferentes."],
            [13.5, "Pronto: achamos a melhor. Com 5 cidades isso é instantâneo para um computador."],
        ],
        desenhar(t) {
            const k = Math.min(ROTAS.length - 1, Math.floor(lin(t, 1, 13) * ROTAS.length));
            const atual = ROTAS[k];
            const vistas = ROTAS.slice(0, k + 1);
            const melhorAte = vistas.reduce((m, r) => (total(r) < total(m) ? r : m));
            const acabou = t >= 13;
            let s = "";
            if (!acabou) s += rota(atual, { cor: C.ambar, sw: 3, op: 0.9 });
            s += rota(melhorAte, { cor: C.verde, sw: acabou ? 6 : 3, dash: acabou ? null : "10 8" });
            s += cidades();
            s += txt(760, 200, `Rota ${k + 1} de ${ROTAS.length}`, { size: 34, peso: 700 });
            s += txt(760, 245, nomeRota(atual), { size: 22, mono: true, cor: C.ambar, op: acabou ? 0.35 : 1 });
            s += txt(760, 280, `${num(Math.round(total(atual)))} km`, { size: 24, cor: C.ambar, op: acabou ? 0.35 : 1 });
            s += txt(760, 360, "Melhor até agora", { size: 22, cor: C.suave });
            s += txt(760, 400, nomeRota(melhorAte), { size: 22, mono: true, cor: C.verde });
            s += txt(760, 437, `${num(Math.round(total(melhorAte)))} km`, { size: 28, peso: 700, cor: C.verde });
            s += txt(760, 520, "(distâncias de exemplo)", { size: 18, cor: C.suave });
            return s;
        },
    };

    const contagem = {
        titulo: "Por que tantas rotas? n!", dur: 15,
        legendas: [
            [0, "Por que tantas rotas? Para a primeira cidade há 5 opções. Para a segunda sobram 4, depois 3, 2 e 1."],
            [7.5, "5 × 4 × 3 × 2 × 1 = 120. Isso se chama 5 fatorial, e escreve-se 5!"],
            [11.5, "Com n cidades, são n! ordens. Por isso a força bruta do caixeiro-viajante é O(n!)."],
        ],
        desenhar(t) {
            let s = txt(W / 2, 130, "Quantas ordens existem para 5 cidades?", { size: 36, peso: 700, ancora: "middle" });
            const op = [5, 4, 3, 2, 1];
            op.forEach((n, i) => {
                const a = 1 + i * 1.2, x = 250 + i * 170;
                const o = aparece(t, a);
                s += ret(x - 60, 220, 120, 110, { fill: C.painel, stroke: C.azul, rx: 12, op: o });
                s += txt(x, 280, n, { size: 48, peso: 700, ancora: "middle", op: o });
                s += txt(x, 312, "opções", { size: 18, ancora: "middle", cor: C.suave, op: o });
                s += txt(x, 370, `${i + 1}ª parada`, { size: 20, ancora: "middle", cor: C.suave, op: aparece(t, a) });
                if (i < 4) s += txt(x + 85, 290, "×", { size: 40, ancora: "middle", cor: C.suave, op: aparece(t, a + 0.6) });
            });
            s += txt(W / 2, 470, "5 × 4 × 3 × 2 × 1 = 120 = 5!", { size: 48, peso: 700, ancora: "middle", mono: true, cor: C.ambar, op: aparece(t, 7.5) });
            s += txt(W / 2, 560, "n cidades  →  n! ordens  →  O(n!)", { size: 34, peso: 600, ancora: "middle", op: aparece(t, 11.5) });
            return s;
        },
    };

    const tabela = [
        { n: 5, f: "120", tempo: "instantâneo", l: Math.log10(120) },
        { n: 10, f: "3.628.800", tempo: "0,004 segundo", l: Math.log10(3628800) },
        { n: 15, f: "1,3 trilhão", tempo: "22 minutos", l: Math.log10(1.3077e12) },
        { n: 20, f: "2,4 quintilhões", tempo: "77 anos", l: Math.log10(2.4329e18) },
        { n: 25, f: "1,6 × 10²⁵", tempo: "490 milhões de anos", l: Math.log10(1.5511e25) },
    ];
    const explosao = {
        titulo: "A explosão", dur: 19,
        legendas: [
            [0, "Agora veja o que acontece quando o número de cidades cresce, com um computador testando 1 bilhão de rotas por segundo."],
            [8, "Com 15 cidades, uns 22 minutos. Com 20, 77 anos."],
            [13.5, "Com 25 cidades, quase 500 milhões de anos. Cada cidade nova multiplica o tempo inteiro."],
        ],
        desenhar(t) {
            let s = txt(W / 2, 100, "Testando 1 bilhão de rotas por segundo", { size: 34, peso: 700, ancora: "middle" });
            const xs = [130, 300, 640];
            s += txt(xs[0], 165, "Cidades", { size: 22, cor: C.suave }) + txt(xs[1], 165, "Rotas (n!)", { size: 22, cor: C.suave }) +
                txt(xs[2], 165, "Tempo", { size: 22, cor: C.suave });
            tabela.forEach((r, i) => {
                const a = 1.2 + i * 2.8, op = aparece(t, a), y = 230 + i * 78;
                const cor = i < 2 ? C.verde : i < 3 ? C.ambar : C.vermelho;
                s += txt(xs[0] + 40, y, r.n, { size: 34, peso: 700, ancora: "middle", op });
                s += txt(xs[1], y, r.f, { size: 28, mono: true, op });
                s += ret(xs[2], y - 28, 560 * (r.l / 25.2) * prog(t, a, a + 1.2), 36, { fill: cor, op: 0.25 * op + 0.1, rx: 6 });
                s += txt(xs[2] + 14, y, r.tempo, { size: 28, peso: 600, cor, op });
            });
            s += txt(W / 2, 135, "(barras em escala logarítmica)", { size: 18, ancora: "middle", cor: C.suave, op: aparece(t, 2) });
            return s;
        },
    };

    const barras = [
        { nome: "n²", v: "400", l: Math.log10(400), cor: C.verde },
        { nome: "2ⁿ", v: "1.048.576", l: Math.log10(1048576), cor: C.ambar },
        { nome: "n!", v: "2.432.902.008.176.640.000", l: Math.log10(2.4329e18), cor: C.vermelho },
    ];
    const comparacao = {
        titulo: "Comparando com outras complexidades", dur: 12,
        legendas: [
            [0, "Compare com outras complexidades, para n = 20."],
            [4.5, "n² são 400 passos. 2ⁿ, um milhão. n!, 2,4 quintilhões."],
        ],
        desenhar(t) {
            let s = txt(W / 2, 120, "Passos para n = 20", { size: 38, peso: 700, ancora: "middle" });
            barras.forEach((b, i) => {
                const a = 1 + i * 1.6, y = 220 + i * 120;
                s += txt(170, y + 36, b.nome, { size: 40, peso: 700, ancora: "end", mono: true, cor: b.cor, op: aparece(t, a) });
                s += ret(200, y, 900 * (b.l / 18.4) * prog(t, a, a + 1.3), 56, { fill: b.cor, op: 0.85, rx: 8 });
                s += txt(210, y + 100, b.v, { size: 24, mono: true, op: aparece(t, a + 1.2), cor: C.texto });
            });
            s += txt(W / 2, 160, "(barras em escala logarítmica)", { size: 18, ancora: "middle", cor: C.suave });
            return s;
        },
    };

    const saida = {
        titulo: "E agora?", dur: 9,
        legendas: [
            [0, "Ninguém conhece um algoritmo rápido que sempre ache a rota perfeita para o caixeiro-viajante."],
            [4.5, "Na prática, usamos heurísticas: respostas boas e rápidas. É aí que entram os algoritmos gulosos."],
        ],
        desenhar(t) {
            return caixa(190, 200, 900, 120, ["Sem algoritmo rápido e exato conhecido", "o caixeiro-viajante é um problema NP-difícil"], { size: 30, op: aparece(t, 0.3), stroke: C.vermelho }) +
                seta(640, 340, 640, 410, { p: prog(t, 4, 4.8), cor: C.suave }) +
                caixa(190, 420, 900, 120, ["Heurística: uma resposta boa, rápida", "ex.: algoritmo guloso do vizinho mais próximo"], { size: 30, op: aparece(t, 4.5), stroke: C.verde });
        },
    };

    iniciar({
        titulo: "O caixeiro-viajante e o tempo O(n!)",
        cenas: [
            cenaTitulo("Quando o tempo explode: O(n!)", "O problema do caixeiro-viajante", 5),
            problema, forca, contagem, explosao, comparacao, saida,
        ],
    });
})();

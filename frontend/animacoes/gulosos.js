// Algoritmos gulosos: a heurística de escolher o melhor agora
(function () {
    const { W, C, txt, ret, circ, caixa, caminho, prog, lin, aparece, lerp, seta, linha, num, cenaTitulo, iniciar } = M;

    // ---------- Ideia ----------
    const ideia = {
        titulo: "A ideia", dur: 11,
        legendas: [
            [0, "Um algoritmo guloso faz, a cada passo, a escolha que parece melhor naquele momento, e nunca volta atrás."],
            [6, "É rápido e simples. Mas olhar só para o agora pode esconder um caminho melhor lá na frente."],
        ],
        desenhar(t) {
            const N = { r: [640, 170, "início"], a: [420, 340, "3"], b: [860, 340, "7"], a2: [420, 510, "20"], b2: [860, 510, "2"] };
            const ar = (u, v, cor, p) => seta(N[u][0], N[u][1] + 34, N[v][0], N[v][1] - 36, { cor, sw: 4, p });
            const gul = prog(t, 2, 2.8), gul2 = prog(t, 3.6, 4.4), melhor = prog(t, 6.5, 7.5);
            let s = ar("r", "a", melhor > 0 ? C.verde : C.borda, 1) + ar("r", "b", gul > 0 ? C.ambar : C.borda, 1) +
                ar("a", "a2", melhor > 0 ? C.verde : C.borda, 1) + ar("b", "b2", gul2 > 0 ? C.ambar : C.borda, 1);
            for (const [k, [x, y, v]] of Object.entries(N)) {
                const cor = (k === "b" && gul > 0) || (k === "b2" && gul2 > 0) ? C.ambar : ((k === "a" || k === "a2") && melhor > 0 ? C.verde : C.texto);
                s += circ(x, y, 36, { fill: C.painel, stroke: cor, sw: 3 }) + txt(x, y + 10, v, { size: k === "r" ? 18 : 30, peso: 700, ancora: "middle", cor });
            }
            s += txt(1000, 260, "Guloso: 7 + 2 = 9", { size: 28, peso: 700, cor: C.ambar, op: aparece(t, 4.4) });
            s += txt(1000, 310, "(7 > 3, então foi pelo 7)", { size: 20, cor: C.suave, op: aparece(t, 4.4) });
            s += txt(80, 260, "Melhor: 3 + 20 = 23", { size: 28, peso: 700, cor: C.verde, op: aparece(t, 7.5) });
            return txt(W / 2, 90, "Pegue o maior número a cada passo", { size: 32, peso: 700, ancora: "middle" }) + s;
        },
    };

    // ---------- Troco que funciona ----------
    function moeda(x, y, v, o = {}) {
        const r = o.r || 40;
        return circ(x, y, r, { fill: o.fill || "#3a3320", stroke: o.cor || C.ambar, sw: 3, op: o.op ?? 1 }) +
            txt(x, y + 9, v, { size: r * 0.62, peso: 700, ancora: "middle", cor: o.cor || C.ambar, op: o.op ?? 1 });
    }
    const trocoOk = {
        titulo: "Troco com as moedas do real", dur: 14,
        legendas: [
            [0, "Exemplo clássico: dar troco com o menor número de moedas. O guloso pega sempre a maior moeda que cabe."],
            [8, "Para 68 centavos: 50, 10, 5, 1, 1 e 1. Seis moedas, e com as moedas do real isso é o melhor possível."],
        ],
        desenhar(t) {
            const tipos = [100, 50, 25, 10, 5, 1], escolha = [50, 10, 5, 1, 1, 1];
            let s = txt(W / 2, 90, "Troco de 68 centavos", { size: 36, peso: 700, ancora: "middle" });
            s += txt(140, 175, "Moedas disponíveis (centavos):", { size: 22, cor: C.suave });
            tipos.forEach((v, i) => (s += moeda(520 + i * 100, 168, v, { r: 36 })));
            let falta = 68, n = 0;
            escolha.forEach((v, i) => {
                const a = 1.8 + i * 1.1, p = prog(t, a, a + 0.6);
                if (p > 0) {
                    s += moeda(lerp(520 + tipos.indexOf(v) * 100, 230 + i * 140, p), lerp(168, 380, p), v, { r: 52, op: 0.4 + 0.6 * p });
                    if (p >= 1) { falta -= v; n++; }
                }
            });
            s += txt(140, 520, `Faltam: ${falta} centavos`, { size: 32, peso: 600, mono: true });
            s += txt(140, 570, `Moedas usadas: ${n}`, { size: 32, peso: 600, mono: true, cor: falta === 0 ? C.verde : C.texto });
            return s;
        },
    };

    // ---------- Troco que falha ----------
    const trocoRuim = {
        titulo: "Quando o guloso erra", dur: 13,
        legendas: [
            [0, "Agora imagine moedas de 1, 3 e 4, e um troco de 6."],
            [3.5, "O guloso pega a maior que cabe, 4. Faltam 2: pega 1 e mais 1. Três moedas."],
            [8, "Mas 3 + 3 dá duas moedas. O mesmo algoritmo, com outras moedas, erra."],
        ],
        desenhar(t) {
            let s = txt(W / 2, 90, "Moedas {1, 3, 4}, troco de 6", { size: 36, peso: 700, ancora: "middle" });
            s += txt(330, 210, "Guloso", { size: 32, peso: 700, ancora: "middle", cor: C.ambar, op: aparece(t, 3) });
            [4, 1, 1].forEach((v, i) => (s += moeda(190 + i * 140, 330, v, { r: 52, op: aparece(t, 3.5 + i * 1) })));
            s += txt(330, 460, "3 moedas", { size: 34, peso: 700, ancora: "middle", cor: C.vermelho, op: aparece(t, 6.5) });
            s += txt(950, 210, "Melhor", { size: 32, peso: 700, ancora: "middle", cor: C.verde, op: aparece(t, 8) });
            [3, 3].forEach((v, i) => (s += moeda(880 + i * 140, 330, v, { r: 52, cor: C.verde, fill: "#173326", op: aparece(t, 8.5 + i * 0.6) })));
            s += txt(950, 460, "2 moedas", { size: 34, peso: 700, ancora: "middle", cor: C.verde, op: aparece(t, 9.8) });
            s += linha(640, 180, 640, 500, { cor: C.borda });
            return s;
        },
    };

    // ---------- Seleção de atividades ----------
    const ATV = [["A", 1, 4], ["B", 3, 5], ["C", 0, 6], ["D", 5, 7], ["E", 3, 9], ["F", 5, 9], ["G", 6, 10], ["H", 8, 11], ["I", 8, 12], ["J", 2, 14], ["K", 12, 16]];
    const TX = (h) => 170 + h * 62, A0 = 2.2, AP = 1.05;
    const decisoes = [];
    { let fim = -1; for (const [n, s, f] of ATV) { const ok = s >= fim; decisoes.push(ok); if (ok) fim = f; } }

    const atividades = {
        titulo: "Seleção de atividades", dur: 21,
        legendas: [
            [0, "Seleção de atividades: uma sala, várias atividades, e queremos encaixar o maior número delas sem sobreposição."],
            [6, "Regra gulosa: pegue a que termina mais cedo e descarte as que começam antes dela acabar. Repita."],
            [15.5, "Resultado: A, D, H e K. Quatro atividades, e dá para provar que nenhuma escolha consegue mais."],
        ],
        desenhar(t) {
            let s = txt(TX(0), 80, "Atividades ordenadas pelo horário de término", { size: 26, peso: 700 });
            for (let h = 0; h <= 16; h += 2) s += txt(TX(h), 122, h, { size: 16, ancora: "middle", cor: C.suave }) + linha(TX(h), 130, TX(h), 600, { cor: "#262a33" });
            const k = Math.floor((t - A0) / AP); // atividade sendo analisada
            let fim = null;
            ATV.forEach(([n, a, b], i) => {
                const y = 150 + i * 41;
                let fill = "#262a33", stroke = C.borda, op = 1, marca = "";
                if (i < k || (i === k && t - A0 - k * AP > 0.55)) {
                    if (decisoes[i]) { fill = C.verde; stroke = C.verde; marca = "✓"; fim = b; }
                    else { op = 0.3; marca = "✗"; }
                } else if (i === k) { stroke = C.ambar; fill = "#3a3320"; }
                s += txt(TX(0) - 22, y + 24, n, { size: 20, peso: 700, ancora: "end", op: Math.max(op, 0.5) });
                s += ret(TX(a), y, TX(b) - TX(a), 32, { fill, stroke, rx: 6, op });
                if (marca) s += txt(TX(b) + 14, y + 23, marca, { size: 20, peso: 700, cor: decisoes[i] ? C.verde : C.vermelho });
            });
            if (fim !== null) s += linha(TX(fim), 135, TX(fim), 600, { cor: C.ambar, dash: "6 6", sw: 2 }) +
                txt(TX(fim) - 6, 615, "fim da última escolhida", { size: 15, cor: C.ambar, ancora: "end" });
            s += txt(1170, 80, "Escolhidas: A, D, H, K", { size: 26, peso: 700, cor: C.verde, ancora: "end", op: aparece(t, 15.5) });
            return s;
        },
    };

    // ---------- Caixeiro-viajante guloso ----------
    const P = { A: [534, 593], B: [618, 284], C: [528, 184], D: [156, 404], E: [424, 497], F: [356, 279] };
    const KM = 0.5, d = (a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]) * KM;
    const comp = (r) => r.reduce((s, c, i) => s + d(c, r[(i + 1) % r.length]), 0);
    const VIZ = (() => { const r = ["A"], resto = new Set("BCDEF"); while (resto.size) { const u = r[r.length - 1];
        const n = [...resto].reduce((m, x) => (d(u, x) < d(u, m) ? x : m)); r.push(n); resto.delete(n); } return r; })();
    const OTIMA = ["A", "B", "C", "F", "D", "E"];
    function trajeto(r, p, o) {
        const pts = [...r, r[0]].map((c) => P[c]), n = pts.length - 1, ate = p * n;
        let dd = `M${pts[0][0]} ${pts[0][1]}`;
        for (let i = 0; i < n && i < ate; i++) { const f = Math.min(1, ate - i);
            dd += `L${lerp(pts[i][0], pts[i + 1][0], f)} ${lerp(pts[i][1], pts[i + 1][1], f)}`; }
        return caminho(dd, o);
    }
    const caixeiro = {
        titulo: "Caixeiro-viajante: vizinho mais próximo", dur: 17,
        legendas: [
            [0, "E o caixeiro-viajante? A heurística gulosa é o vizinho mais próximo: vá sempre para a cidade mais perto que ainda não visitou."],
            [8, "Em vez de testar todas as rotas, ela monta uma rota em poucos passos."],
            [11.5, "Nem sempre é a melhor: aqui ficou cerca de 22% mais longa que a ótima. Mas é rápida, e quase sempre razoável."],
        ],
        desenhar(t) {
            const pg = lin(t, 1, 8), po = prog(t, 11, 13);
            let s = "";
            if (po > 0) s += trajeto(OTIMA, po, { cor: C.verde, sw: 4, dash: "10 8" });
            s += trajeto(VIZ, pg, { cor: C.ambar, sw: 4 });
            const atual = VIZ[Math.min(VIZ.length - 1, Math.floor(pg * VIZ.length))];
            for (const [n, [x, y]] of Object.entries(P)) {
                const dest = n === atual && pg < 1;
                s += circ(x, y, 22, { fill: dest ? C.ambar : "#262a33", stroke: C.texto }) +
                    txt(x, y + 8, n, { size: 21, peso: 700, ancora: "middle", cor: dest ? "#1b1b1b" : C.texto });
            }
            s += txt(780, 200, "Vizinho mais próximo", { size: 30, peso: 700, cor: C.ambar });
            s += txt(780, 240, [...VIZ, "A"].slice(0, 1 + Math.floor(pg * VIZ.length)).join(" → "), { size: 22, mono: true, cor: C.ambar });
            s += txt(780, 285, `${num(Math.round(comp(VIZ)))} km`, { size: 30, peso: 700, cor: C.ambar, op: aparece(t, 8) });
            s += txt(780, 380, "Rota ótima (força bruta)", { size: 26, peso: 700, cor: C.verde, op: aparece(t, 11) });
            s += txt(780, 420, [...OTIMA, "A"].join(" → "), { size: 22, mono: true, cor: C.verde, op: aparece(t, 11) });
            s += txt(780, 465, `${num(Math.round(comp(OTIMA)))} km`, { size: 30, peso: 700, cor: C.verde, op: aparece(t, 11) });
            const pct = Math.round((comp(VIZ) / comp(OTIMA) - 1) * 100);
            s += txt(780, 545, `Guloso: ${pct}% mais longo`, { size: 26, peso: 600, op: aparece(t, 12.5) });
            return s;
        },
    };

    const resumo = {
        titulo: "Resumo", dur: 11,
        legendas: [
            [0, "Resumo: às vezes o guloso é comprovadamente ótimo, como na seleção de atividades e no troco com moedas do real."],
            [6, "Outras vezes é só uma heurística: boa e rápida, sem garantia. Antes de confiar, procure um contraexemplo pequeno."],
        ],
        desenhar: (t) =>
            caixa(80, 170, 540, 300, ["Guloso ÓTIMO", "seleção de atividades", "troco com moedas do real", "Huffman, Dijkstra, Kruskal", "(tem prova)"], { size: 26, stroke: C.verde, cor: C.verde, op: aparece(t, 0.5) }) +
            caixa(660, 170, 540, 300, ["Guloso HEURÍSTICA", "troco com moedas {1, 3, 4}", "caixeiro-viajante", "mochila 0/1", "(sem garantia)"], { size: 26, stroke: C.ambar, cor: C.ambar, op: aparece(t, 6) }),
    };

    iniciar({
        titulo: "Algoritmos gulosos",
        cenas: [cenaTitulo("Algoritmos gulosos", "Escolher o melhor agora, sem olhar para trás", 5), ideia, trocoOk, trocoRuim, atividades, caixeiro, resumo],
    });
})();

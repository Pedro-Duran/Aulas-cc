// Busca simples x busca binária (ideia do capítulo 1 de "Entendendo Algoritmos", de Aditya Bhargava)
(function () {
    const { W, C, txt, ret, caixa, prog, lin, aparece, lerp, num, seta, caminho, linha, cenaTitulo, iniciar } = M;
    const ALVO = 73;
    const X0 = 70, Y0 = 150, PW = 62, PH = 46;

    function grade(estado) {
        let s = "";
        for (let n = 1; n <= 100; n++) {
            const col = (n - 1) % 10, lin_ = Math.floor((n - 1) / 10);
            const x = X0 + col * PW, y = Y0 + lin_ * PH, e = estado(n);
            s += ret(x, y, PW - 6, PH - 6, { fill: e.fill, stroke: e.stroke || "none", rx: 7, op: e.op ?? 1 });
            s += txt(x + (PW - 6) / 2, y + 27, n, { size: 17, ancora: "middle", cor: e.cor || C.texto, op: e.op ?? 1, peso: e.peso || 400 });
        }
        return s;
    }
    const normal = { fill: "#262a33" };
    const fora = { fill: "#1c1f26", cor: "#4b5263", op: 0.55 };
    const chute = { fill: C.ambar, cor: "#1b1b1b", peso: 700 };
    const achou = { fill: C.verde, cor: "#0f2a1e", peso: 700 };

    function painel(titulo, cor, palpites, linhas, op = 1) {
        return `<g opacity="${op}">` +
            txt(760, 190, titulo, { size: 30, peso: 700, cor }) +
            txt(760, 300, palpites, { size: 88, peso: 700 }) +
            txt(760, 340, "palpites", { size: 22, cor: C.suave }) +
            linhas.map((l, i) => txt(760, 410 + i * 38, l, { size: 22, cor: i === 0 ? C.texto : C.suave })).join("") + `</g>`;
    }

    // ---------- Busca simples ----------
    const simples = {
        titulo: "Busca simples", dur: 15,
        legendas: [
            [0, "Busca simples: você chuta 1, depois 2, depois 3… Cada palpite elimina um único número."],
            [6.5, "Para chegar ao 73 foram 73 palpites. Se o número fosse 100, seriam 100."],
            [11.5, "Com n números, o pior caso são n palpites. Isso é tempo linear: O(n)."],
        ],
        desenhar(t) {
            const k = Math.max(1, Math.round(lerp(1, ALVO, lin(t, 1, 10.5))));
            const g = grade((n) => (n < k ? fora : n === k ? (k === ALVO ? achou : chute) : normal));
            const status = k === ALVO ? "Acertou: 73!" : `Chute: ${k} → "é maior"`;
            return txt(X0, 110, "Pensei num número de 1 a 100", { size: 30, peso: 600 }) + g +
                painel("Busca simples", C.ambar, String(k), [status, "Elimina 1 número por palpite"]) +
                txt(760, 560, "Pior caso: 100 palpites  →  O(n)", { size: 26, peso: 600, cor: C.vermelho, op: aparece(t, 11.5) });
        },
    };

    // ---------- Busca binária ----------
    const passos = [];
    { let lo = 1, hi = 100;
      for (;;) { const m = Math.floor((lo + hi) / 2);
        const resp = m === ALVO ? "acertou" : m < ALVO ? "é maior" : "é menor";
        passos.push({ lo, hi, m, resp });
        if (m === ALVO) break;
        if (m < ALVO) lo = m + 1; else hi = m - 1; } }
    const INI = 1, PASSO = 2.6;

    const binaria = {
        titulo: "Busca binária", dur: 22,
        legendas: [
            [0, "Busca binária: comece pelo meio. Chutei 50, e a resposta foi \"é maior\"."],
            [3.4, "De uma vez só, eliminei metade: de 1 a 50 está fora."],
            [6.5, "Cada palpite corta o que sobrou pela metade: 100 → 50 → 24 → 12 → 6 → 3 → 1."],
            [15.5, "Seis palpites em vez de 73. Com 100 números, a busca binária nunca passa de 7."],
        ],
        desenhar(t) {
            const i = Math.min(passos.length - 1, Math.max(0, Math.floor((t - INI) / PASSO)));
            const tp = t - INI - i * PASSO;                 // tempo dentro do passo
            const p = passos[i], fim = p.resp === "acertou";
            const respondeu = tp > 1.0;
            const eliminou = tp > 1.7 && !fim;
            let lo = p.lo, hi = p.hi;
            if (eliminou) { if (p.m < ALVO) lo = p.m + 1; else hi = p.m - 1; }
            const g = grade((n) => n < lo || n > hi ? fora
                : n === p.m ? (fim && respondeu ? achou : chute) : normal);
            const restam = hi - lo + 1;
            const feitos = passos.slice(0, i + (respondeu ? 1 : 0)).map((q) => `${q.m}: ${q.resp}`);
            const hist = [0, 3].map((k, j) => txt(760, 500 + j * 30, feitos.slice(k, k + 3).join("   "), { size: 18, cor: C.suave, mono: true })).join("");
            return txt(X0, 110, "Pensei num número de 1 a 100", { size: 30, peso: 600 }) + g +
                painel("Busca binária", C.azul, String(i + 1), [
                    fim && respondeu ? "Acertou: 73!" : `Chute: ${p.m}${respondeu ? ` → "${p.resp}"` : ""}`,
                    fim && respondeu ? "" : `Restam ${restam} números`,
                ]) +
                hist +
                txt(760, 575, "Com 100 números: no máximo 7 palpites", { size: 24, peso: 600, cor: C.verde, op: aparece(t, 15.5) });
        },
    };

    // ---------- Escala ----------
    const linhas = [
        { n: "100", s: 100, b: 7 },
        { n: "1 milhão", s: 1e6, b: 20 },
        { n: "4 bilhões", s: 4e9, b: 32 },
    ];
    const escala = {
        titulo: "E se a lista crescer?", dur: 16,
        legendas: [
            [0, "E se a lista crescer? Com um milhão de itens, a busca simples pode precisar de um milhão de passos."],
            [6, "A busca binária precisa de no máximo 20. Com 4 bilhões de itens, de 32."],
            [11, "Dobrar a lista acrescenta só um passo na busca binária."],
        ],
        desenhar(t) {
            let s = txt(W / 2, 110, "Quantos passos no pior caso?", { size: 38, peso: 700, ancora: "middle" });
            const xs = [260, 640, 1000];
            s += txt(xs[0], 200, "Itens na lista", { size: 24, cor: C.suave, ancora: "middle" });
            s += txt(xs[1], 200, "Busca simples", { size: 24, cor: C.ambar, ancora: "middle", peso: 600 });
            s += txt(xs[2], 200, "Busca binária", { size: 24, cor: C.azul, ancora: "middle", peso: 600 });
            s += linha(140, 222, 1140, 222, { cor: C.borda });
            linhas.forEach((l, i) => {
                const a = 1 + i * 3.2, op = aparece(t, a), y = 290 + i * 90;
                const cont = lin(t, a + 0.3, a + 2.2);
                s += txt(xs[0], y, l.n, { size: 34, peso: 600, ancora: "middle", op });
                s += txt(xs[1], y, num(Math.round(l.s * cont)), { size: 34, ancora: "middle", op, cor: C.ambar, mono: true });
                s += txt(xs[2], y, num(Math.round(l.b * cont)), { size: 34, ancora: "middle", op, cor: C.azul, mono: true, peso: 700 });
            });
            s += caixa(290, 560, 700, 70, "Dobrou a lista?  Binária: +1 passo.  Simples: o dobro.", { size: 24, op: aparece(t, 11), stroke: C.verde });
            return s;
        },
    };

    // ---------- Big O ----------
    const gx = 120, gy = 600, gw = 560, gh = 420;
    const bigo = {
        titulo: "Notação Big O", dur: 16,
        legendas: [
            [0, "A notação Big O diz como o número de passos cresce quando a entrada cresce."],
            [5.5, "Busca simples: O(n), linear. Busca binária: O(log n), logarítmica — quase uma linha deitada."],
            [11, "log₂ n é quantas vezes você divide n por 2 até sobrar 1. Por exemplo, log₂ 8 = 3."],
        ],
        desenhar(t) {
            const pc = prog(t, 1, 5.5);
            const X = (n) => gx + (n / 100) * gw, Y = (v) => gy - (v / 100) * gh;
            let dl = "", db = "";
            for (let n = 1; n <= 100 * pc; n++) {
                dl += `${n === 1 ? "M" : "L"}${X(n)} ${Y(n)}`;
                db += `${n === 1 ? "M" : "L"}${X(n)} ${Y(Math.log2(n))}`;
            }
            let s = txt(gx, 110, "Passos no pior caso × tamanho da lista", { size: 30, peso: 700 });
            s += linha(gx, gy, gx + gw + 20, gy, { cor: C.suave }) + linha(gx, gy, gx, gy - gh - 20, { cor: C.suave });
            s += txt(gx + gw, gy + 36, "n (itens)", { size: 20, cor: C.suave, ancora: "end" });
            s += txt(gx - 14, gy - gh, "passos", { size: 20, cor: C.suave, ancora: "end" });
            if (dl) s += caminho(dl, { cor: C.ambar, sw: 4 }) + caminho(db, { cor: C.azul, sw: 4 });
            s += txt(X(60), Y(80), "O(n) — busca simples", { size: 24, cor: C.ambar, peso: 600, ancora: "end", op: aparece(t, 5.5) });
            s += txt(X(55), Y(16), "O(log n) — busca binária", { size: 24, cor: C.azul, peso: 600, op: aparece(t, 5.5) });
            // quadro do log
            const op = aparece(t, 11);
            s += `<g opacity="${op}">` + ret(800, 190, 400, 300, { fill: C.painel, stroke: C.borda }) +
                txt(1000, 240, "log₂ 8 = 3", { size: 40, peso: 700, ancora: "middle", mono: true }) +
                txt(1000, 300, "8 → 4 → 2 → 1", { size: 30, ancora: "middle", mono: true, cor: C.azul }) +
                txt(1000, 345, "3 divisões por 2", { size: 22, ancora: "middle", cor: C.suave }) +
                txt(1000, 410, "log₂ 1.000.000 ≈ 20", { size: 26, ancora: "middle", mono: true }) +
                txt(1000, 450, "log₂ 4 bilhões ≈ 32", { size: 26, ancora: "middle", mono: true }) + `</g>`;
            return s;
        },
    };

    // ---------- Cuidado: lista ordenada ----------
    const ordenada = {
        titulo: "Só funciona com a lista ordenada", dur: 10,
        legendas: [
            [0, "Um detalhe importante: a busca binária só funciona se a lista estiver ordenada, como um dicionário."],
            [5.5, "Por isso ordenar é tão útil: ordena-se uma vez, e todas as buscas seguintes ficam rápidas."],
        ],
        desenhar(t) {
            const ok = [3, 8, 15, 21, 34, 42, 57, 63, 78, 91], ruim = [42, 8, 91, 3, 63, 21, 78, 15, 57, 34];
            const fila = (vals, y, cor, op) => vals.map((v, i) =>
                ret(190 + i * 92, y, 80, 64, { fill: "#262a33", stroke: cor, op }) +
                txt(230 + i * 92, y + 42, v, { size: 26, ancora: "middle", op, mono: true })).join("");
            return txt(W / 2, 120, "A busca binária precisa de ordem", { size: 40, peso: 700, ancora: "middle" }) +
                txt(190, 225, "✓ Ordenada: o meio diz para que lado ir", { size: 26, cor: C.verde, op: aparece(t, 0.5) }) +
                fila(ok, 250, C.verde, aparece(t, 0.5)) +
                txt(190, 415, "✗ Fora de ordem: o meio não diz nada", { size: 26, cor: C.vermelho, op: aparece(t, 2.5) }) +
                fila(ruim, 440, C.vermelho, aparece(t, 2.5));
        },
    };

    iniciar({
        titulo: "Busca simples × busca binária",
        cenas: [
            cenaTitulo("Busca simples × busca binária", "Por que alguns algoritmos são muito mais rápidos que outros", 6, [
                [0.5, "Vou pensar num número de 1 a 100. Você tenta adivinhar, e eu só respondo: é maior, é menor ou acertou."],
            ]),
            simples, binaria, escala, bigo, ordenada,
        ],
    });
})();

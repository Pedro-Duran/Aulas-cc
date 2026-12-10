// Encapsulamento com o estudo dos gêmeos: o cadastro pelo método x o cadastro "por fora"
(function () {
    const { W, C, txt, ret, circ, caixa, linha, seta, caminho, prog, lin, aparece, lerp, cenaTitulo, iniciar } = M;
    const V = C.verde, O = C.ambar;

    // ---------- peças ----------
    /** Ficha de um gêmeo. o.cor = cor da dieta; o.furos = lista de campos vazios. */
    function ficha(x, y, nome, o = {}) {
        const w = o.w || 210, h = o.h || 96, cor = o.cor || C.borda;
        let s = ret(x, y, w, h, { fill: o.fill || C.painel, stroke: cor, sw: o.tracejado ? 3 : 2, extra: o.tracejado ? 'stroke-dasharray="8 6"' : "" });
        s += txt(x + 14, y + 30, nome, { size: 20, peso: 700, cor: o.corNome || C.texto });
        (o.linhas || []).forEach(([rot, val], i) => {
            const vazio = val === null;
            s += txt(x + 14, y + 56 + i * 22, rot, { size: 15, cor: C.suave });
            s += txt(x + 104, y + 56 + i * 22, vazio ? "vazio" : val, { size: 15, peso: vazio ? 700 : 400, cor: vazio ? C.vermelho : C.texto });
        });
        return `<g opacity="${o.op ?? 1}">${s}</g>`;
    }
    /** Cartão de um par já no banco: metade vegana, metade onívora. */
    function cartaoPar(x, y, cod, nv, no, o = {}) {
        let s = ret(x, y, 300, 70, { fill: C.painel, stroke: o.stroke || C.borda });
        s += ret(x + 8, y + 26, 138, 36, { fill: "#16352a", stroke: V, rx: 8 }) + txt(x + 77, y + 50, nv, { size: 16, ancora: "middle", cor: V });
        s += ret(x + 154, y + 26, 138, 36, { fill: "#3a2a12", stroke: O, rx: 8 }) + txt(x + 223, y + 50, no, { size: 16, ancora: "middle", cor: O });
        s += txt(x + 10, y + 19, cod, { size: 14, mono: true, cor: C.suave });
        return `<g opacity="${o.op ?? 1}">${s}</g>`;
    }
    const BANCO = { x: 900, y: 120, w: 340, h: 470 };
    function banco(t, o = {}) {
        let s = ret(BANCO.x, BANCO.y, BANCO.w, BANCO.h, { fill: "#181b22", stroke: C.borda });
        s += txt(BANCO.x + BANCO.w / 2, BANCO.y - 16, "Banco do estudo", { size: 22, peso: 700, ancora: "middle", cor: C.suave });
        const n = o.pares ?? 3;
        for (let i = 0; i < n; i++) s += cartaoPar(BANCO.x + 20, BANCO.y + 20 + i * 82, `PAR-0${i + 1}`, ["Bia", "Davi", "Flávia", "Gabriela"][i], ["Ana", "Caio", "Elisa", "Helena"][i]);
        return s;
    }
    function metodo(x, y, w, h, ativo, o = {}) {
        return ret(x, y, w, h, { fill: "#1a2333", stroke: ativo ? C.azul : C.borda, sw: 3, op: o.op ?? 1 }) +
            txt(x + w / 2, y + 36, "estudo.inscreverPar(a, b)", { size: 21, mono: true, ancora: "middle", cor: C.azul, op: o.op ?? 1 });
    }
    const REQS = ["os dois gêmeos juntos", "idênticos confirmados", "maiores de 18", "termo assinado (os dois)", "medidas da semana 0", "sorteio: 1 vegano + 1 onívoro", "código do par gerado"];
    function requisitos(x, y, t0, t, o = {}) {
        return REQS.map((r, i) => {
            const p = aparece(t, t0 + i * 0.75, 0.35);
            const falha = o.falhas && o.falhas.includes(i);
            const cor = p <= 0 ? C.suave : falha ? C.vermelho : V;
            return txt(x, y + i * 36, p > 0 ? (falha ? "✗" : "✓") : "○", { size: 22, peso: 700, cor }) +
                txt(x + 32, y + i * 36, r, { size: 19, cor: p > 0 ? (falha ? C.vermelho : C.texto) : C.suave });
        }).join("");
    }
    function kpi(x, y, valor, rotulo, quebrado, op = 1) {
        return `<g opacity="${op}">${ret(x, y, 170, 74, { fill: quebrado ? "#3a1c1f" : C.painel, stroke: quebrado ? C.vermelho : C.borda })}
            ${txt(x + 14, y + 38, valor, { size: 30, peso: 700, cor: quebrado ? C.vermelho : C.texto, mono: true })}
            ${txt(x + 14, y + 62, rotulo, { size: 14, cor: C.suave })}</g>`;
    }
    function pessoa(x, y, rotulo, cor, op = 1) {
        return `<g opacity="${op}">${circ(x, y - 22, 16, { fill: cor })}${caminho(`M${x - 24} ${y + 24} Q${x} ${y - 6} ${x + 24} ${y + 24}Z`, { fill: cor, cor })}
            ${txt(x, y + 50, rotulo, { size: 17, ancora: "middle", cor: C.suave })}</g>`;
    }

    // ---------- 1. O método ----------
    const cenaMetodo = {
        titulo: "O cadastro pelo método", dur: 17,
        legendas: [
            [0, "No estudo, um gêmeo nunca entra sozinho. Existe uma porta só: o método inscreverPar, que recebe as duas fichas juntas."],
            [5, "Antes de gravar qualquer coisa, o método confere cada requisito do protocolo, um por um."],
            [11, "Se tudo passou, ele sorteia quem fica vegano, gera o código do par e grava os dois já ligados um ao outro."],
        ],
        desenhar(t) {
            const pe = prog(t, 1.2, 3.2), sai = prog(t, 11.5, 13.5);
            let s = banco(t, { pares: 3 }) + metodo(330, 150, 520, 400, t > 3 && t < 14);
            const xa = lerp(60, 360, pe), ya = lerp(220, 200, pe);
            const linhasF = [["nasc.", "26/03/2000"], ["termo", "assinado"]];
            if (sai <= 0) {
                s += ficha(xa, ya, "Gabriela Rocha", { linhas: linhasF, op: 1, w: 200 });
                s += ficha(xa, ya + 110, "Helena Rocha", { linhas: linhasF, op: 1, w: 200 });
            }
            if (t > 3.2 && sai < 1) s += requisitos(590, 225, 5, t);
            if (t > 3.2 && t < 12) s += txt(450, 470, "conferindo…", { size: 18, ancora: "middle", cor: C.suave, op: aparece(t, 3.4) });
            const pd = aparece(t, 10.6, 0.4);
            if (pd > 0 && sai < 1) {
                s += txt(370, 470, "sorteio →", { size: 18, cor: C.suave, op: pd });
                s += txt(470, 470, "Gabriela: vegana", { size: 18, peso: 700, cor: V, op: pd });
                s += txt(470, 498, "Helena: onívora", { size: 18, peso: 700, cor: O, op: pd });
            }
            if (sai > 0) s += cartaoPar(lerp(560, BANCO.x + 20, sai), lerp(330, BANCO.y + 266, sai), "PAR-04", "Gabriela", "Helena", { stroke: V });
            s += txt(W / 2 - 60, 640, "Dentro do método, as regras; fora dele, ninguém mexe na lista.", { size: 22, ancora: "middle", op: aparece(t, 14.5) });
            return s;
        },
    };

    // ---------- 2. O atalho do produtor ----------
    const cenaAtalho = {
        titulo: "Armengo 1: o famoso sem par", dur: 17,
        legendas: [
            [0, "Agora o produtor quer garantir um famoso no documentário. O famoso tem um irmão gêmeo, mas o produtor nem sabe quem é."],
            [6, "Ele não usa o método: escreve o Rafael direto na lista de participantes. Sem gêmeo, sem dieta, sem medidas."],
            [12, "O painel dos analistas supõe que todo mundo tem par: 45 participantes viram 22,5 pares."],
        ],
        desenhar(t) {
            let s = banco(t, { pares: 4 }) + metodo(330, 150, 520, 400, false, { op: 0.45 });
            s += requisitos(590, 225, -10, t);
            s = `<g opacity="0.45">${s}</g>` + banco(t, { pares: 4 });
            s += pessoa(120, 230, "produtor", C.roxo, aparece(t, 0.5));
            const p = prog(t, 6, 9.5);
            const rota = (q) => (q < 0.5 ? [lerp(80, 640, q * 2), lerp(320, 610, Math.sin(q * Math.PI))] : [lerp(640, 920, (q - 0.5) * 2), lerp(610, 470, (q - 0.5) * 2)]);
            if (t > 6) s += caminho("M 150 360 Q 640 720 960 520", { cor: C.roxo, sw: 3, dash: "10 8", op: 0.8 }) +
                txt(560, 668, "participantes.add(rafael)", { size: 20, mono: true, cor: C.roxo, op: aparece(t, 6.5) });
            const [fx, fy] = t < 6 ? [80, 320] : rota(p);
            const chegou = p >= 1;
            if (!chegou) s += ficha(fx, fy, "Rafael (famoso)", { linhas: [["dieta", null], ["semana 0", null]], cor: C.roxo, w: 210, op: aparece(t, 2.5) });
            else {
                const x = BANCO.x + 20, y = BANCO.y + 348;
                s += ret(x, y, 300, 70, { fill: C.painel, stroke: C.vermelho, sw: 3 });
                s += txt(x + 10, y + 19, "par: null", { size: 14, mono: true, cor: C.vermelho });
                s += ret(x + 8, y + 26, 138, 36, { fill: "#2a2a2a", stroke: C.suave, rx: 8 }) + txt(x + 77, y + 50, "Rafael", { size: 16, ancora: "middle" });
                s += ret(x + 154, y + 26, 138, 36, { fill: "none", stroke: C.vermelho, rx: 8, extra: 'stroke-dasharray="6 5"' }) + txt(x + 223, y + 50, "undefined", { size: 16, ancora: "middle", cor: C.vermelho, mono: true });
            }
            const pk = aparece(t, 12, 0.6);
            s += kpi(80, 470, chegou ? "45" : "44", "participantes", chegou, pk) + kpi(80, 560, chegou ? "22,5" : "22", "pares", chegou, pk);
            return s;
        },
    };

    // ---------- 3. O conserto manual ----------
    const cenaConserto = {
        titulo: "Armengo 2: o conserto manual", dur: 19,
        legendas: [
            [0, "Na semana 4, um analista descobre quem é o gêmeo: Gabriel. E conserta à mão, também direto no banco."],
            [6, "Só que o Gabriel nunca passou pelos requisitos: não tem a semana 0, não tem termo, e ninguém sorteou a dieta."],
            [12, "O par existe no papel, mas não serve para comparar. E o pior: a média de todos os onívoros vira NaN."],
        ],
        desenhar(t) {
            let s = banco(t, { pares: 4 });
            const x = BANCO.x + 20, y = BANCO.y + 348;
            s += pessoa(120, 230, "analista", C.ciano, aparece(t, 0.3));
            const p = prog(t, 2.5, 5.5);
            let voando = "";
            if (p < 1) voando = ficha(lerp(80, x + 154, p), lerp(320, y + 26, p), "Gabriel", { linhas: [["entrada", "sem. 4"]], cor: C.ciano, w: 200, h: 74, op: aparece(t, 1.5) }) +
                caminho(`M 150 360 L ${x + 120} ${y + 40}`, { cor: C.ciano, sw: 2, dash: "8 8", op: 0.6 * aparece(t, 2) });
            // cartão do par consertado
            s += ret(x, y, 300, 70, { fill: C.painel, stroke: C.vermelho, sw: 3 });
            s += txt(x + 10, y + 19, p >= 1 ? "PAR-23 (digitado)" : "par: null", { size: 14, mono: true, cor: C.vermelho });
            s += ret(x + 8, y + 26, 138, 36, { fill: "#2a2a2a", stroke: C.suave, rx: 8 }) + txt(x + 77, y + 50, "Rafael", { size: 16, ancora: "middle" });
            if (p >= 1) s += ret(x + 154, y + 26, 138, 36, { fill: "#3a2a12", stroke: O, rx: 8 }) + txt(x + 223, y + 50, "Gabriel", { size: 16, ancora: "middle", cor: O });
            else s += ret(x + 154, y + 26, 138, 36, { fill: "none", stroke: C.vermelho, rx: 8, extra: 'stroke-dasharray="6 5"' });
            s += voando;
            // requisitos que ele pulou
            const pr = t > 6;
            if (pr) s += txt(330, 150, "O que o cadastro à mão deixou para trás", { size: 22, peso: 700, op: aparece(t, 6) }) + requisitos(330, 200, 6.4, t, { falhas: [0, 1, 2, 3, 4, 5, 6] });
            // mini gráfico
            const g = { x: 330, y: 470, w: 380, h: 150 }, pg = aparece(t, 12, 0.6);
            if (pg > 0) {
                s += `<g opacity="${pg}">` + ret(g.x, g.y, g.w, g.h, { fill: C.painel, stroke: C.borda }) +
                    txt(g.x + 14, g.y + 26, "LDL do par 23", { size: 16, peso: 700 }) +
                    [0, 4, 8].map((w, i) => txt(g.x + 50 + i * 140, g.y + g.h - 12, `sem. ${w}`, { size: 13, ancora: "middle", cor: C.suave })).join("") +
                    linha(g.x + 190, g.y + 70, g.x + 330, g.y + 78, { cor: O, sw: 4 }) + circ(g.x + 190, g.y + 70, 6, { fill: O }) + circ(g.x + 330, g.y + 78, 6, { fill: O }) +
                    txt(g.x + 50, g.y + 82, "?", { size: 30, peso: 700, ancora: "middle", cor: C.vermelho }) +
                    txt(g.x + 200, g.y + 112, "sem semana 0 e sem gêmeo vegano", { size: 14, ancora: "middle", cor: C.vermelho }) + "</g>";
                s += kpi(80, 470, "46", "participantes", true, pg) + kpi(80, 560, "NaN", "ΔLDL onívoros", true, aparece(t, 14, 0.6));
            }
            return s;
        },
    };

    // ---------- 4. Fechando a porta ----------
    const CODIGO = [
        ["public class Estudo {", C.texto],
        ["    private final List<ParDeGemeos> pares = new ArrayList<>();", C.texto],
        ["", C.texto],
        ["    public ParDeGemeos inscreverPar(Ficha a, Ficha b) { ... }", C.azul],
        ["", C.texto],
        ["    public List<ParDeGemeos> pares() {", C.texto],
        ["        return List.copyOf(pares);   // só leitura", C.texto],
        ["    }", C.texto],
        ["}", C.texto],
    ];
    const cenaPorta = {
        titulo: "Fechando a porta", dur: 17,
        legendas: [
            [0, "Encapsular é deixar a lista privada: ninguém de fora escreve nela. Quem quiser cadastrar, passa pelo método."],
            [7, "O atalho do produtor deixa de existir: a lista que ele recebe é só para leitura, e o Java recusa a tentativa."],
            [12, "Para incluir o famoso, a produção precisa da ficha dos dois gêmeos. A regra está num lugar só, e vale para todos."],
        ],
        desenhar(t) {
            let s = ret(60, 90, 780, 340, { fill: "#11141a", stroke: C.borda, op: aparece(t, 0.2) });
            CODIGO.forEach(([l, cor], i) => {
                const destaque = (i === 1 && t > 1.5) || (i === 3 && t > 3.5) || (i === 6 && t > 5);
                s += txt(84, 130 + i * 34, l.replace(/ /g, "\u00a0"), { size: 19, mono: true, cor: destaque ? (i === 3 ? C.azul : C.verde) : C.suave, op: aparece(t, 0.4 + i * 0.12) });
            });
            const pe = aparece(t, 7, 0.5);
            s += ret(60, 460, 780, 120, { fill: "#2a1517", stroke: C.vermelho, op: pe });
            s += txt(84, 498, "estudo.pares().add(rafael);", { size: 19, mono: true, op: pe });
            s += txt(84, 534, "java.lang.UnsupportedOperationException", { size: 19, mono: true, cor: C.vermelho, op: aparece(t, 8.3, 0.4) });
            s += txt(84, 562, "a lista devolvida não aceita alterações", { size: 16, cor: C.suave, op: aparece(t, 8.3, 0.4) });
            s += pessoa(1000, 250, "produtor", C.roxo, aparece(t, 7));
            s += caixa(900, 340, 320, 110, ["inscreverPar(rafael, ?)", "pede a ficha do gêmeo"], { size: 19, mono: true, stroke: C.azul, cor: C.azul, op: aparece(t, 12) });
            s += caixa(900, 470, 320, 80, ["regra num lugar só"], { size: 22, stroke: V, cor: V, op: aparece(t, 14) });
            return s;
        },
    };

    const fecho = {
        titulo: "A ideia", dur: 8,
        legendas: [[0, "Encapsulamento: os dados de um objeto só mudam pelos métodos que conhecem as regras."]],
        desenhar: (t) =>
            txt(W / 2, 300, "Encapsulamento", { size: 52, peso: 700, ancora: "middle", op: aparece(t, 0.3) }) +
            txt(W / 2, 370, "os dados só mudam pelos métodos que conhecem as regras", { size: 28, ancora: "middle", cor: C.suave, op: aparece(t, 1.2) }) +
            txt(W / 2, 430, "private  +  uma porta pública bem desenhada", { size: 24, mono: true, ancora: "middle", cor: C.azul, op: aparece(t, 2.4) }),
    };

    iniciar({
        titulo: "Encapsulamento: o cadastro dos gêmeos",
        cenas: [cenaTitulo("O cadastro dos gêmeos", "Encapsulamento: uma porta só, com as regras dentro", 5), cenaMetodo, cenaAtalho, cenaConserto, cenaPorta, fecho],
    });
})();

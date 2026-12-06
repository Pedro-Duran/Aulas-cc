// Como uma aplicação chega até você: localhost, IP, DNS, hospedagem e ngrok
(function () {
    const { W, C, txt, ret, circ, caixa, caminho, prog, lin, aparece, lerp, seta, linha, cenaTitulo, iniciar } = M;

    /** Ponto andando por uma linha poligonal; p de 0 a 1. */
    function pacote(pts, p, cor = C.ambar) {
        if (p <= 0 || p >= 1) return "";
        const segs = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
        let resto = p * segs.reduce((a, b) => a + b, 0), i = 0;
        while (i < segs.length - 1 && resto > segs[i]) resto -= segs[i++];
        const f = resto / segs[i], x = lerp(pts[i][0], pts[i + 1][0], f), y = lerp(pts[i][1], pts[i + 1][1], f);
        return circ(x, y, 16, { fill: cor, op: 0.3 }) + circ(x, y, 9, { fill: cor });
    }
    const servico = (x, y, w, nome, porta, o = {}) =>
        ret(x, y, w, 58, { fill: C.painel, stroke: o.cor || C.borda, op: o.op ?? 1 }) +
        txt(x + 18, y + 37, nome, { size: 21, peso: 600, op: o.op ?? 1 }) +
        txt(x + w - 16, y + 37, porta, { size: 20, mono: true, ancora: "end", cor: C.ciano, op: o.op ?? 1 });

    // ---------- localhost ----------
    const localhost = {
        titulo: "localhost", dur: 15,
        legendas: [
            [0, "Hoje, a plataforma da aula roda no meu computador: o site, a API em Java e o banco Oracle."],
            [6, "localhost quer dizer \"este computador\". Quando você digita localhost no SEU navegador, ele procura no SEU computador."],
            [11, "Por isso o meu localhost não serve para você: lá não tem nada rodando."],
        ],
        desenhar(t) {
            const o1 = aparece(t, 0.3), o2 = aparece(t, 6);
            let s = ret(60, 130, 540, 460, { stroke: C.azul, op: o1, rx: 16 }) +
                txt(85, 170, "Computador do Pedro", { size: 26, peso: 700, cor: C.azul, op: o1 }) +
                txt(85, 200, "localhost = 127.0.0.1 = este computador", { size: 18, cor: C.suave, op: o1 });
            s += servico(100, 240, 460, "Site (servir.mjs)", ":5500", { op: aparece(t, 1) });
            s += servico(100, 360, 460, "API Java (Spring)", ":8080", { op: aparece(t, 1.8) });
            s += servico(100, 480, 460, "Banco Oracle (Docker)", ":1521", { op: aparece(t, 2.6) });
            s += seta(330, 298, 330, 358, { p: prog(t, 2, 2.6), cor: C.suave }) + seta(330, 418, 330, 478, { p: prog(t, 2.8, 3.4), cor: C.suave });
            s += ret(680, 130, 540, 460, { stroke: C.roxo, op: o2, rx: 16 }) +
                txt(705, 170, "Computador do Daniel", { size: 26, peso: 700, cor: C.roxo, op: o2 });
            s += ret(720, 220, 460, 300, { fill: "#f4f5f7", op: o2, rx: 10 }) + ret(720, 220, 460, 44, { fill: "#dfe2e8", op: o2, rx: 10 });
            s += ret(740, 230, 420, 26, { fill: "#fff", op: o2, rx: 13 }) + txt(756, 249, "localhost:5500", { size: 17, mono: true, cor: "#333", op: o2 });
            const oe = aparece(t, 9);
            s += txt(950, 360, "Não é possível acessar", { size: 24, peso: 700, ancora: "middle", cor: "#333", op: oe });
            s += txt(950, 395, "a conexão foi recusada", { size: 18, ancora: "middle", cor: "#666", op: oe });
            s += txt(950, 470, "✗", { size: 54, ancora: "middle", cor: C.vermelho, op: oe });
            s += caminho("M 1180 330 C 1260 330, 1260 480, 1180 480", { cor: C.vermelho, sw: 3, dash: "8 6", op: aparece(t, 7.5) });
            s += txt(1240, 560, "procura no próprio PC", { size: 18, ancora: "end", cor: C.vermelho, op: aparece(t, 7.5) });
            return s;
        },
    };

    // ---------- IP e roteador ----------
    const ip = {
        titulo: "Endereços IP e o roteador", dur: 16,
        legendas: [
            [0, "Na internet, cada máquina é encontrada por um endereço IP, como um número de telefone."],
            [5, "Em casa, quem tem o IP público é o roteador. Os computadores têm IPs internos, que só valem dentro da casa."],
            [10.5, "E o roteador bloqueia conexões que chegam de fora. É uma proteção, e é por isso que você não alcança o meu PC."],
        ],
        desenhar(t) {
            const oN = aparece(t, 0.3), oR = aparece(t, 5);
            let s = `<ellipse cx="640" cy="160" rx="200" ry="80" fill="${C.azul}" fill-opacity="0.12" stroke="${C.azul}" stroke-width="2" opacity="${oN}"/>` +
                txt(640, 170, "Internet", { size: 32, peso: 700, ancora: "middle", op: oN });
            const casa = (x, cor, nome, pub, priv) =>
                ret(x - 230, 280, 460, 310, { stroke: cor, rx: 18, op: oR, extra: 'stroke-dasharray="10 8"' }) +
                txt(x, 580, `casa do ${nome}`, { size: 18, ancora: "middle", cor, op: oR }) +
                caixa(x - 190, 320, 380, 90, ["Roteador", `IP público: ${pub}`], { size: 22, op: oR, stroke: cor }) +
                caixa(x - 190, 450, 380, 90, [`PC do ${nome}`, `IP interno: ${priv}`], { size: 22, op: oR }) +
                linha(x, 410, x, 450, { cor: C.suave, op: oR });
            s += casa(300, C.azul, "Pedro", "198.51.100.7", "192.168.0.10") + casa(980, C.roxo, "Daniel", "203.0.113.25", "192.168.1.5");
            s += linha(300, 320, 520, 210, { cor: C.suave, op: oR }) + linha(980, 320, 760, 210, { cor: C.suave, op: oR });
            const rota = [[980, 450], [980, 410], [760, 210], [520, 210], [300, 320]];
            s += pacote(rota, lin(t, 10.5, 13.5), C.roxo);
            const ob = aparece(t, 13.5);
            s += circ(300, 315, 34, { fill: C.vermelho, op: 0.9 * ob }) + txt(300, 328, "✗", { size: 38, peso: 700, ancora: "middle", op: ob });
            s += txt(300, 270, "bloqueado: veio de fora", { size: 20, peso: 600, ancora: "middle", cor: C.vermelho, op: ob });
            s += txt(W / 2, 265, "(IPs de exemplo)", { size: 16, ancora: "middle", cor: C.suave, op: oR });
            return s;
        },
    };

    // ---------- DNS ----------
    const N = {
        nav: [70, 260, 220, 90, "Navegador", "exemplo.com.br"],
        res: [420, 260, 250, 90, "Resolvedor DNS", "do provedor"],
        raiz: [880, 110, 300, 80, "Servidor raiz", "( . )"],
        br: [880, 270, 300, 80, "Servidor do .br", ""],
        aut: [880, 430, 300, 80, "Servidor de", "exemplo.com.br"],
        site: [420, 500, 250, 90, "Servidor do site", "192.0.2.80"],
    };
    const meio = (k) => [N[k][0] + N[k][2] / 2, N[k][1] + N[k][3] / 2];
    const borda = (k, lado) => { const [x, y, w, h] = N[k]; return { d: [x + w, y + h / 2], e: [x, y + h / 2], b: [x + w / 2, y + h], c: [x + w / 2, y] }[lado]; };
    const dns = {
        titulo: "DNS: a agenda de contatos da internet", dur: 19,
        legendas: [
            [0, "Ninguém decora IPs. Digitamos nomes, como exemplo.com.br. Quem traduz o nome em IP é o DNS."],
            [3, "O navegador pergunta a um resolvedor DNS, que vai perguntando: primeiro à raiz, depois ao servidor do .br…"],
            [8.5, "…até chegar ao servidor responsável por exemplo.com.br, que responde com o IP."],
            [12.5, "Com o IP em mãos, o navegador finalmente faz a requisição HTTP ao servidor do site."],
            [15.5, "O DNS é a agenda de contatos da internet: você procura pelo nome e ele te dá o número."],
        ],
        desenhar(t) {
            let s = "";
            for (const k of Object.keys(N)) {
                const [x, y, w, h, a, b] = N[k];
                const op = k === "site" ? aparece(t, 12.5) : aparece(t, k === "nav" || k === "res" ? 0.3 : 3);
                s += caixa(x, y, w, h, b ? [a, b] : [a], { size: 21, op, stroke: k === "nav" ? C.roxo : k === "site" ? C.verde : C.borda });
            }
            const passo = (a, b, rotulo, ini, o = {}) => {
                const p = prog(t, ini, ini + 0.8);
                return seta(a[0], a[1] + (o.dy || 0), b[0], b[1] + (o.dy || 0), { p, cor: o.cor || C.ambar, sw: 3, dash: o.dash }) +
                    txt(o.lx ?? (a[0] + b[0]) / 2, o.ly ?? ((a[1] + b[1]) / 2 - 12 + (o.dy || 0)), rotulo, { size: 17, ancora: "middle", cor: o.cor || C.ambar, op: aparece(t, ini + 0.6), mono: o.mono });
            };
            s += passo(borda("nav", "d"), borda("res", "e"), "1. exemplo.com.br?", 1.2, { dy: -14 });
            s += passo([670, 280], [880, 150], "2. e o .br?", 3.5, {});
            s += passo([670, 305], [880, 310], "3. e exemplo.com.br?", 6, {});
            s += passo([670, 330], [880, 470], "4. qual o IP?", 8.5, {});
            s += passo([880, 490], [670, 350], "192.0.2.80", 10, { cor: C.verde, dash: "8 6", mono: true, lx: 800, ly: 445 });
            s += passo(borda("res", "e"), borda("nav", "d"), "5. é 192.0.2.80", 11, { cor: C.verde, dy: 18, ly: 340 });
            s += passo(borda("nav", "b"), [420, 545], "6. HTTP: GET /", 12.8, { cor: C.azul, lx: 230, ly: 520 });
            s += caixa(70, 120, 560, 56, "nome → número, como a agenda do celular", { size: 22, op: aparece(t, 15.5), stroke: C.verde, cor: C.verde });
            return s;
        },
    };

    // ---------- Hospedagem ----------
    const hospedagem = {
        titulo: "O que é hospedar", dur: 14,
        legendas: [
            [0, "Hospedar uma aplicação é colocá-la num computador sempre ligado, com IP público, num data center ou na nuvem."],
            [6, "Depois registramos um domínio e configuramos o DNS para apontar o nome para esse IP. Aí qualquer pessoa chega lá."],
            [10.5, "Meu PC não é assim: desliga, pode trocar de IP e o roteador bloqueia quem vem de fora."],
        ],
        desenhar(t) {
            const o1 = aparece(t, 0.3), o2 = aparece(t, 10.5);
            let s = ret(60, 120, 620, 500, { stroke: C.verde, rx: 18, op: o1 }) + txt(90, 165, "Hospedagem (data center / nuvem)", { size: 26, peso: 700, cor: C.verde, op: o1 });
            for (let i = 0; i < 3; i++) s += ret(110, 200 + i * 70, 220, 54, { fill: C.painel, stroke: C.borda, op: o1 }) +
                circ(140, 227 + i * 70, 7, { fill: C.verde, op: o1 }) + linha(165, 227 + i * 70, 300, 227 + i * 70, { cor: C.borda, sw: 6, op: o1 });
            ["✓ ligado 24 horas", "✓ IP público fixo", "✓ domínio + DNS apontando"].forEach((l, i) =>
                (s += txt(370, 235 + i * 70, l, { size: 22, cor: C.verde, op: aparece(t, i < 2 ? 1.5 + i * 0.8 : 6) })));
            s += caixa(110, 450, 520, 70, ["www.aulascc.com.br  →  192.0.2.80"], { size: 22, mono: true, op: aparece(t, 6.5), stroke: C.verde });
            s += txt(370, 580, "qualquer pessoa, de qualquer lugar", { size: 20, ancora: "middle", cor: C.suave, op: aparece(t, 8) });
            s += ret(740, 120, 480, 500, { stroke: C.vermelho, rx: 18, op: o2 }) + txt(770, 165, "PC em casa", { size: 26, peso: 700, cor: C.vermelho, op: o2 });
            ["✗ desliga", "✗ IP pode mudar", "✗ roteador bloqueia", "✗ sem domínio"].forEach((l, i) =>
                (s += txt(790, 250 + i * 70, l, { size: 24, cor: C.vermelho, op: aparece(t, 10.8 + i * 0.5) })));
            return s;
        },
    };

    // ---------- ngrok ----------
    const PC = [880, 130, 360, 520];
    const ngrok = {
        titulo: "ngrok: um túnel até o meu PC", dur: 19,
        legendas: [
            [0, "O ngrok resolve isso com um túnel. Um programa no meu PC abre uma conexão de DENTRO para FORA até os servidores do ngrok. Isso o roteador deixa."],
            [7, "O ngrok me dá um endereço público. O DNS desse nome aponta para os servidores do ngrok."],
            [11.5, "Você acessa esse endereço; o ngrok passa a requisição pelo túnel até o meu PC, e a resposta volta pelo mesmo caminho."],
        ],
        desenhar(t) {
            let s = ret(PC[0], PC[1], PC[2], PC[3], { stroke: C.azul, rx: 16 }) + txt(PC[0] + 20, PC[1] + 38, "PC do Pedro", { size: 24, peso: 700, cor: C.azul });
            s += servico(910, 200, 300, "agente ngrok", "", { cor: C.verde });
            s += servico(910, 310, 300, "servir.mjs", ":5500");
            s += servico(910, 420, 300, "API Java", ":8080");
            s += servico(910, 530, 300, "Oracle", ":1521");
            s += linha(1060, 258, 1060, 310, { cor: C.suave }) + linha(1060, 368, 1060, 420, { cor: C.suave }) + linha(1060, 478, 1060, 530, { cor: C.suave });
            s += linha(830, 110, 830, 660, { cor: C.vermelho, sw: 5, dash: "14 8" }) + txt(830, 690 - 20, "roteador", { size: 18, ancora: "middle", cor: C.vermelho });
            s += `<ellipse cx="520" cy="230" rx="190" ry="85" fill="${C.verde}" fill-opacity="0.1" stroke="${C.verde}" stroke-width="2"/>` +
                txt(520, 222, "Servidores do ngrok", { size: 24, peso: 700, ancora: "middle" }) + txt(520, 255, "(na nuvem)", { size: 18, ancora: "middle", cor: C.suave });
            const pt = prog(t, 1.5, 3.5);
            s += caminho(`M 910 229 L ${lerp(910, 700, pt)} ${lerp(229, 229, pt)}`, { cor: C.verde, sw: 6, op: pt > 0 ? 1 : 0 });
            s += txt(770, 205, "túnel ✓", { size: 20, peso: 700, ancora: "middle", cor: C.verde, op: aparece(t, 3.5) });
            s += txt(735, 290, "aberto de dentro", { size: 16, ancora: "middle", cor: C.verde, op: aparece(t, 4) });
            s += txt(735, 310, "para fora", { size: 16, ancora: "middle", cor: C.verde, op: aparece(t, 4) });
            const oU = aparece(t, 7);
            s += caixa(60, 70, 560, 64, "https://abc123.ngrok-free.dev", { size: 24, mono: true, op: oU, stroke: C.ambar, cor: C.ambar });
            s += caixa(60, 470, 280, 100, ["Navegador", "do Daniel"], { size: 24, stroke: C.roxo, op: aparece(t, 9) });
            s += seta(200, 470, 420, 300, { p: prog(t, 9.5, 10.5), cor: C.roxo, sw: 3 });
            s += txt(250, 365, "DNS: o nome aponta", { size: 16, cor: C.roxo, op: aparece(t, 10.5) }) + txt(250, 385, "para o ngrok", { size: 16, cor: C.roxo, op: aparece(t, 10.5) });
            const ida = [[200, 470], [420, 300], [520, 230], [700, 229], [910, 229], [1060, 229], [1060, 339], [1060, 449], [1060, 559]];
            s += pacote(ida, lin(t, 12, 15.5), C.ambar);
            s += pacote([...ida].reverse(), lin(t, 15.6, 18.6), C.verde);
            return s;
        },
    };

    const resumo = {
        titulo: "Por que ngrok hoje", dur: 10,
        legendas: [
            [0, "É por isso que hoje usamos o ngrok: é o jeito mais rápido de mostrar algo que está rodando no meu computador."],
            [5.5, "Para um produto de verdade, a aplicação iria para uma hospedagem, com domínio próprio e DNS configurado."],
        ],
        desenhar: (t) =>
            caixa(140, 180, 1000, 130, ["ngrok: ótimo para testes e demonstrações", "no plano gratuito aparece uma página de aviso na 1ª visita: é só continuar"], { size: 28, stroke: C.verde, cor: C.verde, op: aparece(t, 0.3) }) +
            caixa(140, 360, 1000, 130, ["Produção: hospedagem de verdade", "servidor sempre ligado + domínio + DNS + HTTPS"], { size: 28, stroke: C.azul, cor: C.azul, op: aparece(t, 5.5) }),
    };

    iniciar({
        titulo: "Hospedagem, DNS e ngrok",
        cenas: [cenaTitulo("Como um site chega até você", "localhost, IP, DNS, hospedagem e ngrok", 5), localhost, ip, dns, hospedagem, ngrok, resumo],
    });
})();

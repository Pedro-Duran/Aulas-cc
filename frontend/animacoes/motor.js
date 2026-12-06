/*
 * Motor das animações da aula.
 *
 * Cada animação é uma lista de cenas. Cada cena tem uma duração e uma função
 * desenhar(t) que devolve o SVG daquele instante (t = segundos desde o começo da cena).
 * Como o desenho depende só de t, dá para pausar, voltar e pular para qualquer ponto.
 */
(function () {
    const W = 1280, H = 720;
    const C = {
        fundo: "#14161b", painel: "#1e2129", borda: "#343a46", texto: "#eef0f4", suave: "#9aa3b2",
        azul: "#5b8cff", verde: "#3ecf8e", vermelho: "#ff6b6b", ambar: "#ffb547", roxo: "#b68cff", ciano: "#4fd1e8",
    };

    // ---------- tempo ----------
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const suave = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const lin = (t, a, b) => clamp((t - a) / (b - a));
    const prog = (t, a, b) => suave(lin(t, a, b));
    const lerp = (a, b, p) => a + (b - a) * p;
    const aparece = (t, a, d = 0.5) => prog(t, a, a + d);

    // ---------- desenho ----------
    const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const fonte = (o) => (o.mono ? "JetBrains Mono, Consolas, monospace" : "Inter, Segoe UI, sans-serif");
    function txt(x, y, s, o = {}) {
        return `<text x="${x}" y="${y}" font-size="${o.size || 26}" fill="${o.cor || C.texto}" font-weight="${o.peso || 400}"
            text-anchor="${o.ancora || "start"}" opacity="${o.op ?? 1}" font-family="${fonte(o)}"
            ${o.extra || ""}>${esc(s)}</text>`;
    }
    function ret(x, y, w, h, o = {}) {
        return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 10}" fill="${o.fill || "none"}"
            stroke="${o.stroke || "none"}" stroke-width="${o.sw || 2}" opacity="${o.op ?? 1}" ${o.extra || ""}/>`;
    }
    function circ(x, y, r, o = {}) {
        return `<circle cx="${x}" cy="${y}" r="${r}" fill="${o.fill || "none"}" stroke="${o.stroke || "none"}"
            stroke-width="${o.sw || 2}" opacity="${o.op ?? 1}"/>`;
    }
    function linha(x1, y1, x2, y2, o = {}) {
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.cor || C.suave}" stroke-width="${o.sw || 2}"
            opacity="${o.op ?? 1}" stroke-linecap="round" ${o.dash ? `stroke-dasharray="${o.dash}"` : ""}/>`;
    }
    /** Seta de (x1,y1) até (x2,y2). p (0..1) faz a seta "crescer". */
    function seta(x1, y1, x2, y2, o = {}) {
        const p = o.p ?? 1;
        if (p <= 0) return "";
        const xe = lerp(x1, x2, p), ye = lerp(y1, y2, p);
        const ang = Math.atan2(ye - y1, xe - x1), k = o.ponta || 13, cor = o.cor || C.suave;
        const a1 = ang + Math.PI * 0.85, a2 = ang - Math.PI * 0.85;
        return `<g opacity="${o.op ?? 1}">${linha(x1, y1, xe, ye, { ...o, op: 1 })}
            <path d="M${xe} ${ye} L${xe + k * Math.cos(a1)} ${ye + k * Math.sin(a1)} L${xe + k * Math.cos(a2)} ${ye + k * Math.sin(a2)}Z" fill="${cor}"/></g>`;
    }
    function caminho(d, o = {}) {
        return `<path d="${d}" fill="${o.fill || "none"}" stroke="${o.cor || C.suave}" stroke-width="${o.sw || 2}"
            opacity="${o.op ?? 1}" stroke-linejoin="round" stroke-linecap="round" ${o.dash ? `stroke-dasharray="${o.dash}"` : ""}/>`;
    }
    const grupo = (conteudo, o = {}) =>
        `<g opacity="${o.op ?? 1}" transform="translate(${o.x || 0} ${o.y || 0}) scale(${o.s ?? 1})">${conteudo}</g>`;
    /** Caixa com texto centralizado (uma ou mais linhas). */
    function caixa(x, y, w, h, linhas, o = {}) {
        const ls = Array.isArray(linhas) ? linhas : [linhas];
        const tam = o.size || 22, alt = tam * 1.3, y0 = y + h / 2 - ((ls.length - 1) * alt) / 2 + tam * 0.35;
        return `<g opacity="${o.op ?? 1}">${ret(x, y, w, h, { fill: o.fill || C.painel, stroke: o.stroke || C.borda, rx: o.rx ?? 12, sw: o.sw })}
            ${ls.map((l, i) => txt(x + w / 2, y0 + i * alt, l, { size: tam, ancora: "middle", peso: i === 0 ? (o.peso || 600) : 400, cor: i === 0 ? (o.cor || C.texto) : C.suave, mono: o.mono })).join("")}</g>`;
    }
    const num = (n) => n.toLocaleString("pt-BR");

    /** Cena de título padrão. */
    function cenaTitulo(titulo, subtitulo, dur = 5, legendas = []) {
        return {
            titulo: "Abertura", dur, legendas,
            desenhar: (t) =>
                txt(W / 2, 330, titulo, { size: 56, peso: 700, ancora: "middle", op: aparece(t, 0.2, 0.8) }) +
                txt(W / 2, 395, subtitulo, { size: 26, ancora: "middle", cor: C.suave, op: aparece(t, 0.8, 0.8) }) +
                ret(W / 2 - 60, 425, 120 * prog(t, 1, 2) , 4, { fill: C.azul, rx: 2 }),
        };
    }

    // ---------- player ----------
    function iniciar(filme) {
        document.title = filme.titulo;
        const raiz = document.getElementById("player");
        raiz.className = "player";
        raiz.innerHTML = `
            <div class="palco"><svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"></svg>
                <div class="legenda"></div><div class="capa"><span></span></div></div>
            <div class="barra">
                <button class="tocar" title="Tocar/pausar (espaço)">▶</button>
                <span class="tempo">0:00 / 0:00</span>
                <div class="trilho"><div class="fundo"></div><div class="cheio"></div><div class="bolinha"></div></div>
                <span class="capitulo"></span>
                <select class="velocidade" title="Velocidade"><option value="0.75">0,75×</option><option value="1" selected>1×</option><option value="1.25">1,25×</option><option value="1.5">1,5×</option></select>
                <button class="cc ativo" title="Legendas (C)">CC</button>
                <button class="tela" title="Tela cheia (F)">⛶</button>
            </div>`;
        const svg = raiz.querySelector("svg"), leg = raiz.querySelector(".legenda");
        const btTocar = raiz.querySelector(".tocar"), tempoEl = raiz.querySelector(".tempo");
        const trilho = raiz.querySelector(".trilho"), cheio = raiz.querySelector(".cheio"), bolinha = raiz.querySelector(".bolinha");
        const capEl = raiz.querySelector(".capitulo");

        const inicios = [];
        let total = 0;
        for (const c of filme.cenas) { inicios.push(total); total += c.dur; }
        inicios.forEach((ini) => {
            const m = document.createElement("div");
            m.className = "marca"; m.style.left = `${(ini / total) * 100}%`;
            trilho.appendChild(m);
        });

        let T = 0, tocando = false, ultimo = 0, vel = 1;
        const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

        function desenhar() {
            let i = inicios.length - 1;
            while (i > 0 && inicios[i] > T) i--;
            const cena = filme.cenas[i];
            // Antes do play, mostra o quadro do título como "capa"
            const capa = !raiz.classList.contains("iniciado") && T === 0;
            const t = capa ? Math.min(2.5, cena.dur) : Math.min(T - inicios[i], cena.dur);
            svg.innerHTML = `<rect width="${W}" height="${H}" fill="${C.fundo}"/>` + cena.desenhar(t);
            const atual = capa ? null : (cena.legendas || []).filter(([ini]) => ini <= t).pop();
            leg.textContent = atual ? atual[1] : "";
            capEl.textContent = `${i + 1}/${filme.cenas.length} · ${cena.titulo}`;
            const p = (T / total) * 100;
            cheio.style.width = `${p}%`; bolinha.style.left = `${p}%`;
            tempoEl.textContent = `${fmt(T)} / ${fmt(total)}`;
        }
        function quadro(agora) {
            if (!tocando) return;
            T += ((agora - ultimo) / 1000) * vel;
            ultimo = agora;
            if (T >= total) { T = total; pausar(); }
            desenhar();
            if (tocando) requestAnimationFrame(quadro);
        }
        function tocar() {
            if (T >= total) T = 0;
            tocando = true; raiz.classList.add("tocando", "iniciado"); btTocar.textContent = "❚❚";
            ultimo = performance.now(); requestAnimationFrame(quadro);
        }
        function pausar() { tocando = false; raiz.classList.remove("tocando"); btTocar.textContent = "▶"; }
        const alternar = () => (tocando ? pausar() : tocar());
        function irPara(s) { T = clamp(s, 0, total); raiz.classList.add("iniciado"); desenhar(); }

        btTocar.onclick = alternar;
        raiz.querySelector(".palco").onclick = alternar;
        raiz.querySelector(".velocidade").onchange = (e) => (vel = Number(e.target.value));
        const btCc = raiz.querySelector(".cc");
        btCc.onclick = () => { raiz.classList.toggle("sem-legenda"); btCc.classList.toggle("ativo"); };
        raiz.querySelector(".tela").onclick = () =>
            document.fullscreenElement ? document.exitFullscreen() : raiz.requestFullscreen?.();
        let arrastando = false;
        const posicao = (e) => { const r = trilho.getBoundingClientRect(); irPara(((e.clientX - r.left) / r.width) * total); };
        trilho.addEventListener("pointerdown", (e) => { arrastando = true; trilho.setPointerCapture(e.pointerId); posicao(e); });
        trilho.addEventListener("pointermove", (e) => arrastando && posicao(e));
        trilho.addEventListener("pointerup", () => (arrastando = false));
        document.addEventListener("keydown", (e) => {
            if (e.key === " ") { e.preventDefault(); alternar(); }
            else if (e.key === "ArrowRight") irPara(T + 5);
            else if (e.key === "ArrowLeft") irPara(T - 5);
            else if (e.key === "PageDown" || e.key === "n") irPara(inicios.find((s) => s > T + 0.01) ?? total);
            else if (e.key === "PageUp" || e.key === "p") irPara([...inicios].reverse().find((s) => s < T - 0.5) ?? 0);
            else if (e.key.toLowerCase() === "c") btCc.click();
            else if (e.key.toLowerCase() === "f") raiz.querySelector(".tela").click();
        });

        // ?t=12 abre a animação nesse segundo (útil para conferir uma cena)
        const tInicial = Number(new URLSearchParams(location.search).get("t"));
        if (tInicial) irPara(tInicial); else desenhar();
        window.__animacao = { irPara, total, tocar, pausar };
    }

    window.M = { W, H, C, clamp, suave, lin, prog, lerp, aparece, esc, txt, ret, circ, linha, seta, caminho, grupo, caixa, num, cenaTitulo, iniciar };
})();

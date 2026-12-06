/** Escapa texto antes de colocar no HTML (evita que um comentário vire código). */
export function esc(texto) {
    return String(texto ?? "")
        .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

export function formatarData(iso) {
    if (!iso) return "";
    const [a, m, d] = iso.slice(0, 10).split("-");
    return `${d}/${m}/${a}`;
}

export function formatarDataHora(iso) {
    if (!iso) return "";
    return `${formatarData(iso)} ${iso.slice(11, 16)}`;
}

/** Cor do termômetro: vermelho (0) -> âmbar (2,5) -> verde (5). */
export function corDaNota(nota) {
    if (nota == null) return "var(--sem-nota)";
    if (nota < 2) return "var(--nota-baixa)";
    if (nota < 3.5) return "var(--nota-media)";
    return "var(--nota-alta)";
}

export function textoEstrelas(nota) {
    if (nota == null) return "—";
    return "★".repeat(nota) + "☆".repeat(5 - nota);
}

let temporizador;
export function avisar(mensagem, tipo = "ok") {
    const el = document.getElementById("aviso");
    el.textContent = mensagem;
    el.className = `aviso visivel ${tipo}`;
    clearTimeout(temporizador);
    temporizador = setTimeout(() => (el.className = "aviso"), 2600);
}

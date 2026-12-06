import { marked } from "./vendor/marked.esm.js";

// "marked" transforma Markdown em HTML. O arquivo fica em js/vendor (funciona sem internet).
marked.setOptions({ gfm: true, breaks: false });

export function renderizarMarkdown(texto) {
    return texto ? marked.parse(texto) : "";
}

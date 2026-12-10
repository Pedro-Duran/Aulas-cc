// Avisa a página da aula qual é a altura deste conteúdo, para o iframe crescer sem barra de rolagem.
(function () {
    function avisar() {
        parent.postMessage({ aulasccAltura: Math.ceil(document.documentElement.scrollHeight) }, "*");
    }
    if (window.ResizeObserver) new ResizeObserver(avisar).observe(document.documentElement);
    window.addEventListener("load", avisar);
    avisar();
})();

/**
 * Quem está logado e, para o tutor, qual aluno ele está olhando.
 * O aluno escolhido fica no sessionStorage para sobreviver a um F5.
 */
const CHAVE = "aulascc.aluno";

export const sessao = {
    usuario: null,
    alunos: [],

    ehTutor() {
        return this.usuario?.papel === "TUTOR";
    },

    /** O id do aluno cujas aulas estão na tela (null para o aluno: a API usa ele mesmo). */
    alunoId() {
        if (!this.ehTutor()) return null;
        const salvo = Number(ler());
        if (this.alunos.some((a) => a.id === salvo)) return salvo;
        return this.alunos[0]?.id ?? null;
    },

    escolherAluno(id) {
        try { sessionStorage.setItem(CHAVE, String(id)); } catch { /* navegador sem storage: tudo bem */ }
    },
};

function ler() {
    try { return sessionStorage.getItem(CHAVE); } catch { return null; }
}

package estudo;

/** O que o estudo mede. Cada indicador sabe se, para ele, diminuir é bom ou ruim. */
public enum Indicador {
    LDL("LDL", "mg/dL", true),
    INSULINA("Insulina em jejum", "µUI/mL", true),
    PESO("Peso", "kg", true),
    B12("Vitamina B12", "pg/mL", false);

    private final String nome;
    private final String unidade;
    private final boolean menorEMelhor;

    Indicador(String nome, String unidade, boolean menorEMelhor) {
        this.nome = nome;
        this.unidade = unidade;
        this.menorEMelhor = menorEMelhor;
    }

    public String nome() { return nome; }
    public String unidade() { return unidade; }

    /** A variação "a" foi melhor que a variação "b"? */
    public boolean melhorQue(double a, double b) {
        return menorEMelhor ? a < b : a > b;
    }
}

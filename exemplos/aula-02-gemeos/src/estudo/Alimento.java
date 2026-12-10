package estudo;

public enum Alimento {
    FEIJAO(false, false), LENTILHA(false, false), TOFU(false, false), ARROZ_INTEGRAL(false, false), BROCOLIS(false, false),
    FRANGO(true, false), SALMAO(true, false), OVO(true, false), IOGURTE(true, false),
    SALSICHA(true, true), BISCOITO_RECHEADO(false, true);

    private final boolean origemAnimal;
    private final boolean ultraprocessado;

    Alimento(boolean origemAnimal, boolean ultraprocessado) {
        this.origemAnimal = origemAnimal;
        this.ultraprocessado = ultraprocessado;
    }

    public boolean origemAnimal() { return origemAnimal; }
    public boolean ultraprocessado() { return ultraprocessado; }
}

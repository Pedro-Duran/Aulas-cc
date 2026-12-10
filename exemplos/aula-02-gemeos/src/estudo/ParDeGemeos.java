package estudo;

/** Um par só existe completo: um vegano e um onívoro, ligados desde a criação. */
public final class ParDeGemeos {

    private final String codigo;
    private final String codigoNoRegistro;
    private final GemeoVegano vegano;
    private final GemeoOnivoro onivoro;

    ParDeGemeos(String codigo, String codigoNoRegistro, GemeoVegano vegano, GemeoOnivoro onivoro) {
        this.codigo = codigo;
        this.codigoNoRegistro = codigoNoRegistro;
        this.vegano = vegano;
        this.onivoro = onivoro;
    }

    public String codigo() { return codigo; }
    public String codigoNoRegistro() { return codigoNoRegistro; }
    public GemeoVegano vegano() { return vegano; }
    public GemeoOnivoro onivoro() { return onivoro; }

    /** Quem melhorou mais neste indicador? */
    public Participante melhorouMais(Indicador i) {
        return i.melhorQue(vegano.variacao(i), onivoro.variacao(i)) ? vegano : onivoro;
    }

    @Override
    public String toString() { return codigo + ": " + vegano + " × " + onivoro; }
}

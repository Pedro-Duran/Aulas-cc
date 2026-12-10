package estudo;

public final class GemeoOnivoro extends Gemeo {

    GemeoOnivoro(Ficha ficha) {
        super(ficha);
    }

    @Override public String dieta() { return "onívoro"; }

    /** Dieta onívora saudável: come de tudo, mas também sem ultraprocessados. */
    @Override
    public boolean podeComer(Alimento alimento) {
        return !alimento.ultraprocessado();
    }
}

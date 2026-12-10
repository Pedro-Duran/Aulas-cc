package estudo;

/** HERANÇA: um GemeoVegano É UM Gemeo. Herda nome, medidas e aderência; só diz o que muda. */
public final class GemeoVegano extends Gemeo {

    GemeoVegano(Ficha ficha) {
        super(ficha);
    }

    @Override public String dieta() { return "vegano"; }

    /** Dieta vegana saudável: nada de origem animal, nada ultraprocessado. */
    @Override
    public boolean podeComer(Alimento alimento) {
        return !alimento.origemAnimal() && !alimento.ultraprocessado();
    }
}

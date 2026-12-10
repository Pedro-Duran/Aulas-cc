package estudo;

/** As medidas de uma pessoa numa semana (0, 4 ou 8). Um record é imutável: depois de criado, não muda. */
public record Medidas(double ldl, double insulina, double peso, double b12) {

    public double valor(Indicador i) {
        return switch (i) {
            case LDL -> ldl;
            case INSULINA -> insulina;
            case PESO -> peso;
            case B12 -> b12;
        };
    }
}

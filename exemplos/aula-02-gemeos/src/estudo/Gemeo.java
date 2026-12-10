package estudo;

import java.time.LocalDate;
import java.util.List;
import java.util.TreeMap;

/**
 * ABSTRAÇÃO + HERANÇA: o que todo gêmeo do estudo tem em comum.
 * É abstrata porque não existe "um gêmeo sem dieta" no estudo: todo objeto é
 * um GemeoVegano ou um GemeoOnivoro.
 */
public abstract class Gemeo implements Participante {

    // ENCAPSULAMENTO: atributos privados; ninguém de fora troca o nome ou apaga uma semana.
    private final String nome;
    private final LocalDate nascimento;
    private final TreeMap<Integer, Medidas> medidasPorSemana = new TreeMap<>();

    // Construtor sem "public": só classes do pacote estudo (na prática, o Estudo) criam gêmeos.
    Gemeo(Ficha ficha) {
        this.nome = ficha.nome();
        this.nascimento = ficha.nascimento();
        this.medidasPorSemana.put(0, ficha.semana0());
    }

    /** Também fechado ao pacote: medidas só entram pelo Estudo, sempre do par inteiro. */
    void registrar(int semana, Medidas medidas) {
        medidasPorSemana.put(semana, medidas);
    }

    @Override public String nome() { return nome; }

    public LocalDate nascimento() { return nascimento; }

    @Override
    public double medida(Indicador indicador, int semana) {
        Medidas m = medidasPorSemana.get(semana);
        if (m == null) throw new IllegalArgumentException(nome + " não tem medidas na semana " + semana);
        return m.valor(indicador);
    }

    @Override
    public double variacao(Indicador indicador) {
        return medidasPorSemana.lastEntry().getValue().valor(indicador) - medidasPorSemana.firstEntry().getValue().valor(indicador);
    }

    public int ultimaSemanaMedida() { return medidasPorSemana.lastKey(); }

    /**
     * Escrito UMA vez, para todas as dietas. Funciona porque chama podeComer(),
     * e cada subclasse responde podeComer() do seu jeito (polimorfismo).
     */
    @Override
    public double aderencia(List<Alimento> refeicoes) {
        if (refeicoes.isEmpty()) return 1.0;
        long dentro = refeicoes.stream().filter(this::podeComer).count();
        return (double) dentro / refeicoes.size();
    }

    // Cada dieta é obrigada a responder estas duas perguntas.
    @Override public abstract String dieta();
    @Override public abstract boolean podeComer(Alimento alimento);

    @Override
    public String toString() { return nome + " (" + dieta() + ")"; }
}

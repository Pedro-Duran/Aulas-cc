package estudo;

import java.util.List;

/**
 * INTERFACE: o que qualquer participante do estudo sabe responder.
 * O painel dos analistas só conhece esta interface; não sabe (nem precisa saber)
 * se do outro lado está um GemeoVegano, um GemeoOnivoro ou outra dieta que ainda vai existir.
 */
public interface Participante {

    String nome();

    String dieta();

    /** A medida de um indicador numa semana (0, 4 ou 8). */
    double medida(Indicador indicador, int semana);

    /** Quanto o indicador mudou da semana 0 até a última semana medida. */
    double variacao(Indicador indicador);

    /** A pergunta é a mesma para todos; a resposta depende da dieta. */
    boolean podeComer(Alimento alimento);

    /** De 0 a 1: que fração das refeições registradas seguiu a dieta. */
    double aderencia(List<Alimento> refeicoes);
}

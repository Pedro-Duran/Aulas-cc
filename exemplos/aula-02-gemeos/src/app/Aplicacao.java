package app;

import estudo.Alimento;
import estudo.CadastroInvalidoException;
import estudo.Estudo;
import estudo.Ficha;
import estudo.Indicador;
import estudo.Medidas;
import estudo.ParDeGemeos;
import estudo.Participante;

import java.time.LocalDate;
import java.util.List;

public class Aplicacao {

    public static void main(String[] args) {
        Estudo estudo = new Estudo("Você é o que você come", LocalDate.of(2022, 5, 1), 42);

        // 1. Cadastro pelo método: as duas fichas juntas
        LocalDate nasc = LocalDate.of(1990, 3, 26);
        ParDeGemeos p1 = estudo.inscreverPar(
                new Ficha("Ana Almeida", nasc, "RG-0107", true, true, new Medidas(112, 9.8, 68.0, 540)),
                new Ficha("Bia Almeida", nasc, "RG-0107", true, true, new Medidas(110, 9.1, 67.2, 525)));
        ParDeGemeos p2 = estudo.inscreverPar(
                new Ficha("Caio Barros", LocalDate.of(1985, 7, 2), "RG-0233", true, true, new Medidas(131, 12.0, 84.5, 480)),
                new Ficha("Davi Barros", LocalDate.of(1985, 7, 2), "RG-0233", true, true, new Medidas(127, 11.4, 83.0, 470)));
        System.out.println("Inscritos: " + p1 + " | " + p2);

        estudo.registrarSemana("PAR-01", 4, new Medidas(101, 7.9, 66.9, 500), new Medidas(108, 9.4, 67.8, 545));
        estudo.registrarSemana("PAR-01", 8, new Medidas(96, 7.0, 66.1, 480), new Medidas(107, 9.6, 67.9, 550));
        estudo.registrarSemana("PAR-02", 4, new Medidas(118, 10.1, 83.4, 450), new Medidas(126, 11.6, 83.1, 475));
        estudo.registrarSemana("PAR-02", 8, new Medidas(110, 9.0, 82.1, 430), new Medidas(125, 11.9, 83.4, 480));

        // 2. Tentativas de cadastro "por fora"
        System.out.println("\n--- O produtor tenta inscrever o famoso ---");
        try {
            estudo.inscreverPar(new Ficha("Rafael Lima", null, "RG-0999", false, false, null), null);
        } catch (CadastroInvalidoException e) {
            System.out.println(e.getMessage());
        }
        try {
            estudo.inscreverPar(
                    new Ficha("Rafael Lima", LocalDate.of(1988, 1, 10), "RG-0999", true, false, null),
                    new Ficha("Gabriel Lima", null, "RG-0999", false, false, null));
        } catch (CadastroInvalidoException e) {
            System.out.println(e.getMessage());
        }
        try {
            estudo.pares().add(p1);   // tentar escrever direto na lista
        } catch (UnsupportedOperationException e) {
            System.out.println("pares().add(...) recusado: a lista devolvida é só para leitura");
        }
        // new GemeoOnivoro(ficha);  <- nem compila fora do pacote estudo: o construtor não é público

        // 3. O painel só conhece a interface
        Painel painel = new Painel();
        painel.compararPares(estudo.pares(), Indicador.LDL);
        painel.compararPares(estudo.pares(), Indicador.B12);
        System.out.println();
        painel.mediaPorDieta(estudo.participantes(), Indicador.LDL);

        // 4. Polimorfismo: a mesma pergunta, respostas diferentes
        List<Alimento> diario = List.of(Alimento.FEIJAO, Alimento.OVO, Alimento.TOFU, Alimento.FRANGO, Alimento.BISCOITO_RECHEADO);
        System.out.println("\nO mesmo diário alimentar para todos: " + diario);
        for (Participante p : estudo.participantes()) {
            System.out.printf("  %-22s pode comer ovo? %-5s  aderência à própria dieta: %3.0f%%%n",
                    p.nome() + " (" + p.dieta() + ")", p.podeComer(Alimento.OVO), p.aderencia(diario) * 100);
        }
    }
}

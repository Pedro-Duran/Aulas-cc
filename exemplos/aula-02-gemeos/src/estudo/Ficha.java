package estudo;

import java.time.LocalDate;

/**
 * A ficha que a produção preenche para cada gêmeo. É só um formulário:
 * quem decide se ela está boa é o Estudo, no método inscreverPar.
 */
public record Ficha(
        String nome,
        LocalDate nascimento,
        String codigoNoRegistroDeGemeos,   // as duas fichas de um par têm o mesmo código
        boolean identicoConfirmado,
        boolean termoAssinado,
        Medidas semana0) {
}

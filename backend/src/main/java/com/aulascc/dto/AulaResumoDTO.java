package com.aulascc.dto;

import java.time.LocalDate;

/** O que aparece na lista de aulas: só o necessário, sem o conteúdo inteiro. */
public record AulaResumoDTO(
        Long id,
        Integer numero,
        String titulo,
        LocalDate data,
        String resumo,
        int totalTopicos,
        int topicosAvaliados,
        Double mediaEstrelas
) {
}

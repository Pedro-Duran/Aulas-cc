package com.aulascc.dto;

import java.time.LocalDate;
import java.util.List;

/** A página da aula: dados da aula + seções + tópicos com a última nota. */
public record AulaDetalheDTO(
        Long id,
        Integer numero,
        String titulo,
        LocalDate data,
        String resumo,
        List<SecaoDTO> secoes
) {
}

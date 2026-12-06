package com.aulascc.dto;

/** Uma linha do painel do tutor: um tópico e como o aluno está nele. */
public record PainelItemDTO(
        Long topicoId,
        Long aulaId,
        Integer aulaNumero,
        String aulaTitulo,
        String secaoTitulo,
        String topicoTitulo,
        Integer ultimaNota,
        Integer primeiraNota,
        Double media,
        int totalAvaliacoes,
        String dicaDiagnostico
) {
}

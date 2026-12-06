package com.aulascc.dto;

/**
 * Repare: ultimaNota, ultimoComentario e totalAvaliacoes NÃO existem na entidade Topico.
 * São calculados no Service. Por isso DTO e Entity são classes diferentes:
 * a Entity tem o formato do banco; o DTO tem o formato que a tela precisa.
 */
public record TopicoDTO(
        Long id,
        Integer ordem,
        String titulo,
        String dicaDiagnostico,
        Integer ultimaNota,
        String ultimoComentario,
        int totalAvaliacoes
) {
}

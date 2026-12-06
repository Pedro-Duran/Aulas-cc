package com.aulascc.dto;

import com.aulascc.entity.Avaliacao;

import java.time.LocalDateTime;

public record AvaliacaoDTO(Long id, Long topicoId, Integer estrelas, String comentario, LocalDateTime criadoEm) {

    /** Converte a Entity em DTO. Só copia o que o cliente deve ver. */
    public static AvaliacaoDTO de(Avaliacao a) {
        return new AvaliacaoDTO(a.getId(), a.getTopico().getId(), a.getEstrelas(), a.getComentario(), a.getCriadoEm());
    }
}

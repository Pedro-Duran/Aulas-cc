package com.aulascc.dto;

import java.util.List;

public record SecaoDTO(
        Long id,
        Integer ordem,
        String titulo,
        String conteudo,
        String referencias,
        Double mediaEstrelas,
        List<TopicoDTO> topicos
) {
}

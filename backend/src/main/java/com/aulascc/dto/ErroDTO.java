package com.aulascc.dto;

import java.time.LocalDateTime;

/** Formato único de erro devolvido pela API. */
public record ErroDTO(int status, String erro, String mensagem, LocalDateTime momento) {
}

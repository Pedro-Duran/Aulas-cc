package com.aulascc.dto;

import java.time.LocalDate;

/** Dados que o cliente envia para criar ou editar uma aula (sem id: quem gera o id é o banco). */
public record AulaFormDTO(Integer numero, String titulo, LocalDate data, String resumo) {
}

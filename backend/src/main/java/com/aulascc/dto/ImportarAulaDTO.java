package com.aulascc.dto;

import java.time.LocalDate;
import java.util.List;

/** Uma aula inteira em JSON (aula + seções + tópicos), para cadastrar tudo de uma vez. */
public record ImportarAulaDTO(
        Integer numero,
        String titulo,
        LocalDate data,
        String resumo,
        List<Secao> secoes
) {
    public record Secao(String titulo, String conteudo, String referencias, List<Topico> topicos) {
    }

    public record Topico(String titulo, String dicaDiagnostico) {
    }
}

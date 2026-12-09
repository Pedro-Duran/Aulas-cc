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
    /** tituloAnterior (opcional): o título que a seção tinha antes, para ela ser achada e renomeada. */
    public record Secao(String titulo, String tituloAnterior, String conteudo, String referencias, List<Topico> topicos) {

        public boolean temTitulo(String t) {
            return t != null && (t.equals(titulo) || t.equals(tituloAnterior));
        }
    }

    public record Topico(String titulo, String dicaDiagnostico) {
    }
}

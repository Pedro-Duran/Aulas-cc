package com.aulascc.service;

import com.aulascc.exception.DadosInvalidosException;

/** Pequenas regras reaproveitadas pelos Services. */
final class Validacoes {

    private Validacoes() {
    }

    static String textoObrigatorio(String valor, String campo, int maximo) {
        if (valor == null || valor.isBlank()) {
            throw new DadosInvalidosException("O campo '" + campo + "' é obrigatório.");
        }
        return textoOpcional(valor, campo, maximo);
    }

    static String textoOpcional(String valor, String campo, int maximo) {
        if (valor == null) {
            return null;
        }
        String limpo = valor.trim();
        if (limpo.length() > maximo) {
            throw new DadosInvalidosException("O campo '" + campo + "' aceita no máximo " + maximo + " caracteres.");
        }
        return limpo.isEmpty() ? null : limpo;
    }

    static Integer positivo(Integer valor, String campo) {
        if (valor == null || valor < 1) {
            throw new DadosInvalidosException("O campo '" + campo + "' deve ser um número maior que zero.");
        }
        return valor;
    }

    static Double media(java.util.stream.IntStream notas) {
        var estatistica = notas.summaryStatistics();
        if (estatistica.getCount() == 0) {
            return null;
        }
        return Math.round(estatistica.getAverage() * 10) / 10.0;
    }
}

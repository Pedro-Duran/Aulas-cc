package com.aulascc.exception;

/** Vira HTTP 400. Ex.: 7 estrelas, título vazio. */
public class DadosInvalidosException extends RuntimeException {
    public DadosInvalidosException(String mensagem) {
        super(mensagem);
    }
}

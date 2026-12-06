package com.aulascc.exception;

/** Vira HTTP 409. Ex.: cadastrar duas aulas com o mesmo número. */
public class ConflitoException extends RuntimeException {
    public ConflitoException(String mensagem) {
        super(mensagem);
    }
}

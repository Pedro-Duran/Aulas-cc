package com.aulascc.exception;

/** Vira HTTP 404. Ex.: pedir a aula 99 quando ela não existe. */
public class RecursoNaoEncontradoException extends RuntimeException {
    public RecursoNaoEncontradoException(String mensagem) {
        super(mensagem);
    }
}

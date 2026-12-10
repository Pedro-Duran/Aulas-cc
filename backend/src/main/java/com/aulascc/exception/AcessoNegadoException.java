package com.aulascc.exception;

/** Está logado, mas não pode fazer isso (vira HTTP 403). Ex.: aluno tentando abrir o painel do tutor. */
public class AcessoNegadoException extends RuntimeException {
    public AcessoNegadoException(String mensagem) {
        super(mensagem);
    }
}

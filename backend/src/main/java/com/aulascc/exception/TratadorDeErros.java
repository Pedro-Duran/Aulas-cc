package com.aulascc.exception;

import com.aulascc.dto.ErroDTO;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.LocalDateTime;

/**
 * Traduz exceções Java em respostas HTTP.
 * Assim o Service só lança "RecursoNaoEncontradoException" e não precisa saber o que é HTTP.
 */
@RestControllerAdvice
public class TratadorDeErros {

    @ExceptionHandler(RecursoNaoEncontradoException.class)
    public ResponseEntity<ErroDTO> naoEncontrado(RecursoNaoEncontradoException e) {
        return resposta(HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler(DadosInvalidosException.class)
    public ResponseEntity<ErroDTO> invalido(DadosInvalidosException e) {
        return resposta(HttpStatus.BAD_REQUEST, e.getMessage());
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ErroDTO> jsonMalFormado(HttpMessageNotReadableException e) {
        return resposta(HttpStatus.BAD_REQUEST, "O corpo da requisição não é um JSON válido.");
    }

    @ExceptionHandler(ConflitoException.class)
    public ResponseEntity<ErroDTO> conflito(ConflitoException e) {
        return resposta(HttpStatus.CONFLICT, e.getMessage());
    }

    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<ErroDTO> faltouParametro(MissingServletRequestParameterException e) {
        return resposta(HttpStatus.BAD_REQUEST, "Falta o parâmetro '" + e.getParameterName() + "'.");
    }

    @ExceptionHandler(NaoAutenticadoException.class)
    public ResponseEntity<ErroDTO> naoAutenticado(NaoAutenticadoException e) {
        return resposta(HttpStatus.UNAUTHORIZED, e.getMessage());
    }

    @ExceptionHandler(AcessoNegadoException.class)
    public ResponseEntity<ErroDTO> acessoNegado(AcessoNegadoException e) {
        return resposta(HttpStatus.FORBIDDEN, e.getMessage());
    }

    private ResponseEntity<ErroDTO> resposta(HttpStatus status, String mensagem) {
        ErroDTO corpo = new ErroDTO(status.value(), status.getReasonPhrase(), mensagem, LocalDateTime.now());
        return ResponseEntity.status(status).body(corpo);
    }
}

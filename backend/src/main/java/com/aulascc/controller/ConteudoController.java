package com.aulascc.controller;

import com.aulascc.dto.SecaoDTO;
import com.aulascc.dto.SecaoFormDTO;
import com.aulascc.dto.TopicoDTO;
import com.aulascc.dto.TopicoFormDTO;
import com.aulascc.service.ConteudoService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

/** Seções e tópicos de uma aula. */
@RestController
@RequestMapping("/api")
public class ConteudoController {

    private final ConteudoService conteudoService;

    public ConteudoController(ConteudoService conteudoService) {
        this.conteudoService = conteudoService;
    }

    @PostMapping("/aulas/{aulaId}/secoes")
    @ResponseStatus(HttpStatus.CREATED)
    public SecaoDTO criarSecao(@PathVariable Long aulaId, @RequestBody SecaoFormDTO form) {
        return conteudoService.criarSecao(aulaId, form);
    }

    @PutMapping("/secoes/{id}")
    public SecaoDTO atualizarSecao(@PathVariable Long id, @RequestBody SecaoFormDTO form) {
        return conteudoService.atualizarSecao(id, form);
    }

    @DeleteMapping("/secoes/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluirSecao(@PathVariable Long id) {
        conteudoService.excluirSecao(id);
    }

    @PostMapping("/secoes/{secaoId}/topicos")
    @ResponseStatus(HttpStatus.CREATED)
    public TopicoDTO criarTopico(@PathVariable Long secaoId, @RequestBody TopicoFormDTO form) {
        return conteudoService.criarTopico(secaoId, form);
    }

    @PutMapping("/topicos/{id}")
    public TopicoDTO atualizarTopico(@PathVariable Long id, @RequestBody TopicoFormDTO form) {
        return conteudoService.atualizarTopico(id, form);
    }

    @DeleteMapping("/topicos/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluirTopico(@PathVariable Long id) {
        conteudoService.excluirTopico(id);
    }
}

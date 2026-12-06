package com.aulascc.controller;

import com.aulascc.dto.AvaliacaoDTO;
import com.aulascc.dto.NovaAvaliacaoDTO;
import com.aulascc.service.AvaliacaoService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** O termômetro de entendimento. */
@RestController
@RequestMapping("/api/topicos/{topicoId}/avaliacoes")
public class AvaliacaoController {

    private static final Logger log = LoggerFactory.getLogger(AvaliacaoController.class);

    private final AvaliacaoService avaliacaoService;

    public AvaliacaoController(AvaliacaoService avaliacaoService) {
        this.avaliacaoService = avaliacaoService;
    }

    // POST http://localhost:8080/api/topicos/5/avaliacoes   corpo: {"estrelas":4,"comentario":"..."}
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AvaliacaoDTO avaliar(@PathVariable Long topicoId, @RequestBody NovaAvaliacaoDTO dto) {
        log.info("[CONTROLLER] POST /api/topicos/{}/avaliacoes chegou com {} estrela(s) -> chamando o Service",
                topicoId, dto.estrelas());
        AvaliacaoDTO salva = avaliacaoService.avaliar(topicoId, dto);
        log.info("[CONTROLLER] devolvendo 201 Created");
        return salva;
    }

    // PATCH http://localhost:8080/api/topicos/5/avaliacoes/ultima   corpo: {"comentario":"..."}
    @PatchMapping("/ultima")
    public AvaliacaoDTO comentarUltima(@PathVariable Long topicoId, @RequestBody NovaAvaliacaoDTO dto) {
        return avaliacaoService.comentarUltima(topicoId, dto.comentario());
    }

    // GET http://localhost:8080/api/topicos/5/avaliacoes
    @GetMapping
    public List<AvaliacaoDTO> historico(@PathVariable Long topicoId) {
        return avaliacaoService.historico(topicoId);
    }
}

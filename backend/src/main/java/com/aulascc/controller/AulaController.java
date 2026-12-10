package com.aulascc.controller;

import com.aulascc.dto.AulaDetalheDTO;
import com.aulascc.dto.AulaFormDTO;
import com.aulascc.dto.AulaResumoDTO;
import com.aulascc.dto.ImportarAulaDTO;
import com.aulascc.service.AulaService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

/**
 * CONTROLLER: a porta de entrada HTTP.
 *
 * Recebe a requisição (método + caminho + corpo JSON), chama o Service
 * e devolve a resposta (status + corpo JSON). Não tem regra de negócio.
 */
@RestController
@RequestMapping("/api/aulas")
public class AulaController {

    private static final Logger log = LoggerFactory.getLogger(AulaController.class);

    private final AulaService aulaService;

    public AulaController(AulaService aulaService) {
        this.aulaService = aulaService;
    }

    // GET http://localhost:8080/api/aulas            (aluno: as suas aulas)
    // GET http://localhost:8080/api/aulas?alunoId=3  (tutor: as aulas do aluno 3)
    @GetMapping
    public List<AulaResumoDTO> listar(@RequestParam(required = false) Long alunoId) {
        log.info("[CONTROLLER] GET /api/aulas chegou -> chamando AulaService.listar()");
        List<AulaResumoDTO> aulas = aulaService.listar(alunoId);
        log.info("[CONTROLLER] devolvendo 200 OK com {} aula(s)", aulas.size());
        return aulas;
    }

    // GET http://localhost:8080/api/aulas/1
    @GetMapping("/{id}")
    public AulaDetalheDTO buscar(@PathVariable Long id) {
        log.info("[CONTROLLER] GET /api/aulas/{} chegou -> chamando AulaService.buscar()", id);
        AulaDetalheDTO aula = aulaService.buscar(id);
        log.info("[CONTROLLER] devolvendo 200 OK com a aula \"{}\"", aula.titulo());
        return aula;
    }

    // POST http://localhost:8080/api/aulas?alunoId=3   corpo: {"numero":2,"titulo":"...","data":"2026-12-09"}
    @PostMapping
    public ResponseEntity<AulaDetalheDTO> criar(@RequestParam Long alunoId, @RequestBody AulaFormDTO form) {
        AulaDetalheDTO criada = aulaService.criar(alunoId, form);
        return ResponseEntity.created(URI.create("/api/aulas/" + criada.id())).body(criada);
    }

    // POST http://localhost:8080/api/aulas/importar?alunoId=3   corpo: a aula inteira com seções e tópicos
    @PostMapping("/importar")
    public ResponseEntity<AulaDetalheDTO> importar(@RequestParam Long alunoId, @RequestBody ImportarAulaDTO dto) {
        AulaDetalheDTO criada = aulaService.importar(alunoId, dto);
        return ResponseEntity.created(URI.create("/api/aulas/" + criada.id())).body(criada);
    }

    // PUT http://localhost:8080/api/aulas/1
    @PutMapping("/{id}")
    public AulaDetalheDTO atualizar(@PathVariable Long id, @RequestBody AulaFormDTO form) {
        return aulaService.atualizar(id, form);
    }

    // DELETE http://localhost:8080/api/aulas/1
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable Long id) {
        aulaService.excluir(id);
    }
}

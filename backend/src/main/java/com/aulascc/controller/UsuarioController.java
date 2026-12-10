package com.aulascc.controller;

import com.aulascc.dto.UsuarioDTO;
import com.aulascc.service.Acesso;
import com.aulascc.service.UsuarioService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/** Quem está logado e, para o tutor, a lista de alunos. */
@RestController
@RequestMapping("/api")
public class UsuarioController {

    private final Acesso acesso;
    private final UsuarioService usuarioService;

    public UsuarioController(Acesso acesso, UsuarioService usuarioService) {
        this.acesso = acesso;
        this.usuarioService = usuarioService;
    }

    // GET /api/eu  -> 200 com o usuário logado, ou 401 se ninguém fez login
    @GetMapping("/eu")
    public UsuarioDTO eu() {
        return UsuarioDTO.de(acesso.eu());
    }

    // GET /api/alunos  (só o tutor)
    @GetMapping("/alunos")
    public List<UsuarioDTO> alunos() {
        acesso.exigirTutor();
        return usuarioService.listarAlunos();
    }

    // POST /api/alunos  corpo: {"email":"aluno@gmail.com"}  (só o tutor) -> pré-cadastra o aluno
    @PostMapping("/alunos")
    @ResponseStatus(HttpStatus.CREATED)
    public UsuarioDTO cadastrarAluno(@RequestBody Map<String, String> corpo) {
        acesso.exigirTutor();
        return UsuarioDTO.de(usuarioService.garantirAluno(corpo.get("email")));
    }
}

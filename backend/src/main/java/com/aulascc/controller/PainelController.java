package com.aulascc.controller;

import com.aulascc.dto.PainelItemDTO;
import com.aulascc.service.PainelService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/painel")
public class PainelController {

    private final PainelService painelService;

    public PainelController(PainelService painelService) {
        this.painelService = painelService;
    }

    // GET http://localhost:8080/api/painel?alunoId=3   (só o tutor)
    @GetMapping
    public List<PainelItemDTO> painel(@RequestParam Long alunoId) {
        return painelService.montar(alunoId);
    }
}

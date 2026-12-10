package com.aulascc;

import com.aulascc.dto.ImportarAulaDTO;
import com.aulascc.entity.Aula;
import com.aulascc.entity.Avaliacao;
import com.aulascc.entity.Topico;
import com.aulascc.entity.Usuario;
import com.aulascc.repository.AulaRepository;
import com.aulascc.repository.AvaliacaoRepository;
import com.aulascc.repository.UsuarioRepository;
import com.aulascc.service.AulaService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/** A carga inicial (seed) renomeia seções e tópicos sem perder avaliações, e apaga o que saiu do JSON. */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:sinc;DB_CLOSE_DELAY=-1",
        "spring.datasource.username=sa", "spring.datasource.password=",
        "spring.jpa.show-sql=false",
        "aulascc.seed.aluno=daniel@x.com"
})
@Transactional
class SincronizacaoTest {

    @Autowired AulaService aulaService;
    @Autowired AulaRepository aulaRepository;
    @Autowired UsuarioRepository usuarioRepository;
    @Autowired AvaliacaoRepository avaliacaoRepository;

    @Test
    void aula2SobeNaOrdemNovaComOCasoPrimeiro() {
        Usuario daniel = usuarioRepository.findByEmailIgnoreCase("daniel@x.com").orElseThrow();
        Aula aula = aulaRepository.findByAlunoAndNumero(daniel, 2).orElseThrow();
        assertEquals(9, aula.getSecoes().size());
        assertEquals("2.1 O caso: o estudo dos gêmeos", aula.getSecoes().get(0).getTitulo());
        assertEquals("2.3 O que é OOP", aula.getSecoes().get(2).getTitulo());
        assertNull(aula.getSecoes().get(0).getReferencias());
    }

    @Test
    void renomearTopicoMantemAvaliacaoERemoverApaga() {
        Usuario daniel = usuarioRepository.findByEmailIgnoreCase("daniel@x.com").orElseThrow();
        Aula aula = aulaRepository.findByAlunoAndNumero(daniel, 2).orElseThrow();
        var secao = aula.getSecoes().get(1); // 2.2 Relembrando
        Topico classe = secao.getTopicos().get(0);
        avaliacaoRepository.save(new Avaliacao(classe, 4, "ok"));

        // Mesmo conteúdo, mas o 1º tópico renomeado (com tituloAnterior) e o 3º removido
        ImportarAulaDTO.Secao s = new ImportarAulaDTO.Secao(secao.getTitulo(), null, secao.getConteudo(), null, List.of(
                new ImportarAulaDTO.Topico("Classe e objeto", classe.getTitulo(), "dica"),
                new ImportarAulaDTO.Topico(secao.getTopicos().get(1).getTitulo(), null, secao.getTopicos().get(1).getDicaDiagnostico())));
        aulaService.sincronizarConteudo(daniel, new ImportarAulaDTO(2, aula.getTitulo(), null, aula.getResumo(),
                List.of(s)));

        assertEquals(2, secao.getTopicos().size());
        Topico renomeado = secao.getTopicos().get(0);
        assertEquals("Classe e objeto", renomeado.getTitulo());
        assertEquals(classe.getId(), renomeado.getId());
        assertEquals(1, avaliacaoRepository.findByTopicoIdOrderByCriadoEmDesc(renomeado.getId()).size());
    }
}

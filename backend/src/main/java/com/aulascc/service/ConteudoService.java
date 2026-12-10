package com.aulascc.service;

import com.aulascc.dto.SecaoDTO;
import com.aulascc.dto.SecaoFormDTO;
import com.aulascc.dto.TopicoDTO;
import com.aulascc.dto.TopicoFormDTO;
import com.aulascc.entity.Aula;
import com.aulascc.entity.Secao;
import com.aulascc.entity.Topico;
import com.aulascc.exception.RecursoNaoEncontradoException;
import com.aulascc.repository.SecaoRepository;
import com.aulascc.repository.TopicoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static com.aulascc.service.Validacoes.*;

/** CRUD de seções e tópicos (o conteúdo de cada aula). Só o tutor mexe no conteúdo. */
@Service
public class ConteudoService {

    private final AulaService aulaService;
    private final SecaoRepository secaoRepository;
    private final TopicoRepository topicoRepository;
    private final Acesso acesso;

    public ConteudoService(AulaService aulaService, SecaoRepository secaoRepository, TopicoRepository topicoRepository,
                           Acesso acesso) {
        this.aulaService = aulaService;
        this.acesso = acesso;
        this.secaoRepository = secaoRepository;
        this.topicoRepository = topicoRepository;
    }

    @Transactional
    public SecaoDTO criarSecao(Long aulaId, SecaoFormDTO form) {
        acesso.exigirTutor();
        Aula aula = aulaService.encontrar(aulaId);
        Integer ordem = form.ordem() != null ? positivo(form.ordem(), "ordem") : aula.getSecoes().size() + 1;
        Secao secao = new Secao(ordem, textoObrigatorio(form.titulo(), "titulo", 150), form.conteudo(), form.referencias());
        aula.adicionarSecao(secao);
        return paraDTO(secaoRepository.save(secao));
    }

    @Transactional
    public SecaoDTO atualizarSecao(Long id, SecaoFormDTO form) {
        acesso.exigirTutor();
        Secao secao = encontrarSecao(id);
        secao.atualizar(form.ordem() != null ? positivo(form.ordem(), "ordem") : secao.getOrdem(),
                textoObrigatorio(form.titulo(), "titulo", 150), form.conteudo(), form.referencias());
        return paraDTO(secao);
    }

    @Transactional
    public void excluirSecao(Long id) {
        acesso.exigirTutor();
        Secao secao = encontrarSecao(id);
        secao.getAula().getSecoes().remove(secao); // orphanRemoval apaga do banco
    }

    @Transactional
    public TopicoDTO criarTopico(Long secaoId, TopicoFormDTO form) {
        acesso.exigirTutor();
        Secao secao = encontrarSecao(secaoId);
        Integer ordem = form.ordem() != null ? positivo(form.ordem(), "ordem") : secao.getTopicos().size() + 1;
        Topico topico = new Topico(ordem, textoObrigatorio(form.titulo(), "titulo", 150),
                textoOpcional(form.dicaDiagnostico(), "dicaDiagnostico", 1000));
        secao.adicionarTopico(topico);
        return AulaService.paraTopicoDTO(topicoRepository.save(topico));
    }

    @Transactional
    public TopicoDTO atualizarTopico(Long id, TopicoFormDTO form) {
        acesso.exigirTutor();
        Topico topico = encontrarTopico(id);
        topico.atualizar(form.ordem() != null ? positivo(form.ordem(), "ordem") : topico.getOrdem(),
                textoObrigatorio(form.titulo(), "titulo", 150),
                textoOpcional(form.dicaDiagnostico(), "dicaDiagnostico", 1000));
        return AulaService.paraTopicoDTO(topico);
    }

    @Transactional
    public void excluirTopico(Long id) {
        acesso.exigirTutor();
        Topico topico = encontrarTopico(id);
        topico.getSecao().getTopicos().remove(topico);
    }

    Secao encontrarSecao(Long id) {
        return secaoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Seção " + id + " não encontrada."));
    }

    Topico encontrarTopico(Long id) {
        return topicoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Tópico " + id + " não encontrado."));
    }

    private SecaoDTO paraDTO(Secao secao) {
        List<TopicoDTO> topicos = secao.getTopicos().stream().map(AulaService::paraTopicoDTO).toList();
        return new SecaoDTO(secao.getId(), secao.getOrdem(), secao.getTitulo(), secao.getConteudo(),
                secao.getReferencias(), null, topicos);
    }
}

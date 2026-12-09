package com.aulascc.service;

import com.aulascc.dto.*;
import com.aulascc.entity.Aula;
import com.aulascc.entity.Avaliacao;
import com.aulascc.entity.Secao;
import com.aulascc.entity.Topico;
import com.aulascc.exception.ConflitoException;
import com.aulascc.exception.RecursoNaoEncontradoException;
import com.aulascc.repository.AulaRepository;
import com.aulascc.repository.SecaoRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.stream.Stream;
import java.util.List;
import java.util.Objects;

import static com.aulascc.service.Validacoes.*;

/**
 * SERVICE: onde moram as regras de negócio.
 *
 * O Controller não sabe como o banco funciona; o Repository não sabe o que é uma regra.
 * O Service fica no meio: valida, decide, chama o Repository e monta os DTOs de resposta.
 */
@Service
public class AulaService {

    private static final Logger log = LoggerFactory.getLogger(AulaService.class);

    private final AulaRepository aulaRepository;
    private final SecaoRepository secaoRepository;

    // Injeção de dependência: o Spring cria os Repositories e entrega aqui pelo construtor
    public AulaService(AulaRepository aulaRepository, SecaoRepository secaoRepository) {
        this.aulaRepository = aulaRepository;
        this.secaoRepository = secaoRepository;
    }

    @Transactional(readOnly = true)
    public List<AulaResumoDTO> listar() {
        log.info("  [SERVICE]    AulaService.listar() -> pedindo as aulas ao Repository");
        return aulaRepository.findAllByOrderByNumeroAsc().stream().map(this::paraResumo).toList();
    }

    @Transactional(readOnly = true)
    public AulaDetalheDTO buscar(Long id) {
        log.info("  [SERVICE]    AulaService.buscar({}) -> pedindo a aula ao Repository", id);
        Aula aula = encontrar(id);
        log.info("  [SERVICE]    aula encontrada, convertendo Entity -> DTO");
        return paraDetalhe(aula);
    }

    @Transactional
    public AulaDetalheDTO criar(AulaFormDTO form) {
        Integer numero = positivo(form.numero(), "numero");
        // Regra de negócio: não existem duas "Aula 3"
        if (aulaRepository.existsByNumero(numero)) {
            throw new ConflitoException("Já existe uma aula com o número " + numero + ".");
        }
        Aula aula = new Aula(numero,
                textoObrigatorio(form.titulo(), "titulo", 150),
                form.data(),
                textoOpcional(form.resumo(), "resumo", 1000));
        return paraDetalhe(aulaRepository.save(aula));
    }

    @Transactional
    public AulaDetalheDTO atualizar(Long id, AulaFormDTO form) {
        Aula aula = encontrar(id);
        Integer numero = positivo(form.numero(), "numero");
        if (aulaRepository.existsByNumeroAndIdNot(numero, id)) {
            throw new ConflitoException("Já existe outra aula com o número " + numero + ".");
        }
        aula.atualizar(numero, textoObrigatorio(form.titulo(), "titulo", 150), form.data(),
                textoOpcional(form.resumo(), "resumo", 1000));
        return paraDetalhe(aula); // dentro da transação, o Hibernate salva a alteração sozinho
    }

    @Transactional
    public void excluir(Long id) {
        aulaRepository.delete(encontrar(id));
    }

    /** Cadastra uma aula inteira (com seções e tópicos) a partir de um JSON. */
    @Transactional
    public AulaDetalheDTO importar(ImportarAulaDTO dto) {
        Integer numero = positivo(dto.numero(), "numero");
        if (aulaRepository.existsByNumero(numero)) {
            throw new ConflitoException("Já existe uma aula com o número " + numero + ".");
        }
        Aula aula = new Aula(numero, textoObrigatorio(dto.titulo(), "titulo", 150), dto.data(),
                textoOpcional(dto.resumo(), "resumo", 1000));

        List<ImportarAulaDTO.Secao> secoes = dto.secoes() == null ? List.of() : dto.secoes();
        for (int i = 0; i < secoes.size(); i++) {
            ImportarAulaDTO.Secao s = secoes.get(i);
            Secao secao = new Secao(i + 1, textoObrigatorio(s.titulo(), "secao.titulo", 150), s.conteudo(), s.referencias());
            List<ImportarAulaDTO.Topico> topicos = s.topicos() == null ? List.of() : s.topicos();
            for (int j = 0; j < topicos.size(); j++) {
                ImportarAulaDTO.Topico t = topicos.get(j);
                secao.adicionarTopico(new Topico(j + 1, textoObrigatorio(t.titulo(), "topico.titulo", 150),
                        textoOpcional(t.dicaDiagnostico(), "topico.dicaDiagnostico", 1000)));
            }
            aula.adicionarSecao(secao);
        }
        return paraDetalhe(aulaRepository.save(aula));
    }

    /** Quanto a sincronização mudou. */
    public record ResumoSincronizacao(int secoesNovas, int secoesAtualizadas, int topicosNovos, int topicosAtualizados) {
        public boolean mudouAlgo() {
            return secoesNovas + secoesAtualizadas + topicosNovos + topicosAtualizados > 0;
        }
    }

    /**
     * Atualiza uma aula que já existe a partir do JSON, casando seções e tópicos pelo título:
     * seções e tópicos novos são criados; os existentes têm texto, referências, ordem e dica atualizados.
     * Nada é apagado, então as avaliações do aluno ficam intactas.
     */
    @Transactional
    public ResumoSincronizacao sincronizarConteudo(ImportarAulaDTO dto) {
        Aula aula = aulaRepository.findByNumero(dto.numero()).orElse(null);
        if (aula == null || dto.secoes() == null) {
            return new ResumoSincronizacao(0, 0, 0, 0);
        }
        int secoesNovas = 0, secoesAtualizadas = 0, topicosNovos = 0, topicosAtualizados = 0;
        if (!Objects.equals(aula.getResumo(), dto.resumo()) || !Objects.equals(aula.getTitulo(), dto.titulo())) {
            aula.atualizar(aula.getNumero(), dto.titulo(), aula.getData(), dto.resumo());
        }

        for (int i = 0; i < dto.secoes().size(); i++) {
            ImportarAulaDTO.Secao s = dto.secoes().get(i);
            int ordem = i + 1;
            List<ImportarAulaDTO.Topico> topicosDoJson = s.topicos() == null ? List.of() : s.topicos();

            Secao secao = aula.getSecoes().stream()
                    .filter(x -> s.temTitulo(x.getTitulo())).findFirst().orElse(null);
            if (secao == null) {
                secao = new Secao(ordem, s.titulo(), s.conteudo(), s.referencias());
                aula.adicionarSecao(secao);
                secoesNovas++;
            } else if (!Objects.equals(secao.getConteudo(), s.conteudo())
                    || !Objects.equals(secao.getReferencias(), s.referencias())
                    || !secao.getTitulo().equals(s.titulo())
                    || secao.getOrdem() != ordem) {
                secao.atualizar(ordem, s.titulo(), s.conteudo(), s.referencias());
                secoesAtualizadas++;
            }

            for (int j = 0; j < topicosDoJson.size(); j++) {
                ImportarAulaDTO.Topico t = topicosDoJson.get(j);
                int ordemTopico = j + 1;
                Topico topico = secao.getTopicos().stream()
                        .filter(x -> x.getTitulo().equals(t.titulo())).findFirst().orElse(null);
                if (topico == null) {
                    secao.adicionarTopico(new Topico(ordemTopico, t.titulo(), t.dicaDiagnostico()));
                    topicosNovos++;
                } else if (topico.getOrdem() != ordemTopico
                        || !Objects.equals(topico.getDicaDiagnostico(), t.dicaDiagnostico())) {
                    topico.atualizar(ordemTopico, topico.getTitulo(), t.dicaDiagnostico());
                    topicosAtualizados++;
                }
            }
        }
        return new ResumoSincronizacao(secoesNovas, secoesAtualizadas, topicosNovos, topicosAtualizados);
    }

    /** Cria a aula vazia, se ainda não existir (as seções entram depois, na sincronização). */
    @Transactional
    public boolean garantirAula(ImportarAulaDTO dto) {
        if (aulaRepository.existsByNumero(dto.numero())) {
            return false;
        }
        aulaRepository.save(new Aula(positivo(dto.numero(), "numero"),
                textoObrigatorio(dto.titulo(), "titulo", 150), dto.data(), textoOpcional(dto.resumo(), "resumo", 1000)));
        return true;
    }

    /**
     * Seções que o JSON desta aula lista, mas que hoje estão em OUTRA aula, mudam de aula
     * levando tópicos e avaliações junto. Devolve quantas mudaram.
     */
    @Transactional
    public int trazerSecoesDeOutrasAulas(ImportarAulaDTO dto) {
        Aula aula = aulaRepository.findByNumero(dto.numero()).orElseThrow();
        if (dto.secoes() == null) return 0;
        List<String> titulos = dto.secoes().stream()
                .flatMap(s -> Stream.of(s.titulo(), s.tituloAnterior())).filter(Objects::nonNull).toList();
        int movidas = 0;
        for (Secao secao : secaoRepository.findByTituloIn(titulos)) {
            if (!secao.getAula().getId().equals(aula.getId())) {
                secaoRepository.moverParaAula(secao.getId(), aula.getId());
                movidas++;
            }
        }
        return movidas;
    }

    /** Apaga as seções desta aula que saíram do JSON (com seus tópicos e avaliações). Devolve quantas. */
    @Transactional
    public List<String> removerSecoesForaDoJson(ImportarAulaDTO dto) {
        Aula aula = aulaRepository.findByNumero(dto.numero()).orElseThrow();
        List<ImportarAulaDTO.Secao> doJson = dto.secoes() == null ? List.of() : dto.secoes();
        List<Secao> sobrando = aula.getSecoes().stream()
                .filter(x -> doJson.stream().noneMatch(s -> s.temTitulo(x.getTitulo()))).toList();
        aula.getSecoes().removeAll(sobrando);   // orphanRemoval apaga do banco
        return sobrando.stream().map(Secao::getTitulo).toList();
    }

    Aula encontrar(Long id) {
        return aulaRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Aula " + id + " não encontrada."));
    }

    // ---------- Conversões Entity -> DTO ----------

    private AulaResumoDTO paraResumo(Aula aula) {
        List<Topico> topicos = aula.getSecoes().stream().flatMap(s -> s.getTopicos().stream()).toList();
        int avaliados = (int) topicos.stream().filter(t -> t.ultimaAvaliacao().isPresent()).count();
        Double media = media(topicos.stream().flatMap(t -> t.ultimaAvaliacao().stream())
                .mapToInt(Avaliacao::getEstrelas));
        return new AulaResumoDTO(aula.getId(), aula.getNumero(), aula.getTitulo(), aula.getData(),
                aula.getResumo(), topicos.size(), avaliados, media);
    }

    AulaDetalheDTO paraDetalhe(Aula aula) {
        List<SecaoDTO> secoes = new ArrayList<>();
        for (Secao secao : aula.getSecoes()) {
            List<TopicoDTO> topicos = secao.getTopicos().stream().map(AulaService::paraTopicoDTO).toList();
            Double media = media(topicos.stream().filter(t -> t.ultimaNota() != null)
                    .mapToInt(TopicoDTO::ultimaNota));
            secoes.add(new SecaoDTO(secao.getId(), secao.getOrdem(), secao.getTitulo(), secao.getConteudo(),
                    secao.getReferencias(), media, topicos));
        }
        return new AulaDetalheDTO(aula.getId(), aula.getNumero(), aula.getTitulo(), aula.getData(),
                aula.getResumo(), secoes);
    }

    static TopicoDTO paraTopicoDTO(Topico t) {
        var ultima = t.ultimaAvaliacao();
        return new TopicoDTO(t.getId(), t.getOrdem(), t.getTitulo(), t.getDicaDiagnostico(),
                ultima.map(Avaliacao::getEstrelas).orElse(null),
                ultima.map(Avaliacao::getComentario).orElse(null),
                t.getAvaliacoes().size());
    }
}

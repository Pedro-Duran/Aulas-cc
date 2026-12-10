package com.aulascc.service;

import com.aulascc.dto.AvaliacaoDTO;
import com.aulascc.dto.NovaAvaliacaoDTO;
import com.aulascc.entity.Avaliacao;
import com.aulascc.entity.Topico;
import com.aulascc.exception.DadosInvalidosException;
import com.aulascc.exception.RecursoNaoEncontradoException;
import com.aulascc.repository.AvaliacaoRepository;
import com.aulascc.repository.TopicoRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static com.aulascc.service.Validacoes.textoOpcional;

/** O termômetro: registra e consulta as estrelas que o aluno dá para cada tópico. */
@Service
public class AvaliacaoService {

    private static final Logger log = LoggerFactory.getLogger(AvaliacaoService.class);

    public static final int MIN_ESTRELAS = 0;
    public static final int MAX_ESTRELAS = 5;

    private final TopicoRepository topicoRepository;
    private final AvaliacaoRepository avaliacaoRepository;
    private final Acesso acesso;

    public AvaliacaoService(TopicoRepository topicoRepository, AvaliacaoRepository avaliacaoRepository, Acesso acesso) {
        this.topicoRepository = topicoRepository;
        this.avaliacaoRepository = avaliacaoRepository;
        this.acesso = acesso;
    }

    @Transactional
    public AvaliacaoDTO avaliar(Long topicoId, NovaAvaliacaoDTO dto) {
        log.info("  [SERVICE]    AvaliacaoService.avaliar() -> aplicando as regras de negócio");

        // Regra 1: a nota precisa existir e estar entre 0 e 5
        Integer estrelas = dto.estrelas();
        if (estrelas == null || estrelas < MIN_ESTRELAS || estrelas > MAX_ESTRELAS) {
            throw new DadosInvalidosException("A avaliação deve ter de " + MIN_ESTRELAS + " a " + MAX_ESTRELAS + " estrelas.");
        }
        // Regra 2: o comentário é opcional, mas curto
        String comentario = textoOpcional(dto.comentario(), "comentario", 500);

        // Regra 3: só dá para avaliar um tópico que existe
        log.info("  [SERVICE]    pedindo ao Repository o tópico {}", topicoId);
        Topico topico = topicoRepository.findById(topicoId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Tópico " + topicoId + " não encontrado."));
        // Regra 4: só o aluno dono da aula avalia
        acesso.exigirSerOAluno(topico.getSecao().getAula());

        log.info("  [SERVICE]    regras ok, pedindo ao Repository para salvar a avaliação");
        Avaliacao salva = avaliacaoRepository.save(new Avaliacao(topico, estrelas, comentario));

        log.info("  [SERVICE]    salvo com id {}, convertendo Entity -> DTO", salva.getId());
        return AvaliacaoDTO.de(salva);
    }

    /** Muda só o comentário da avaliação mais recente (sem criar uma avaliação nova). */
    @Transactional
    public AvaliacaoDTO comentarUltima(Long topicoId, String comentario) {
        Topico topico = topicoRepository.findById(topicoId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Tópico " + topicoId + " não encontrado."));
        acesso.exigirSerOAluno(topico.getSecao().getAula());
        Avaliacao ultima = topico.ultimaAvaliacao()
                .orElseThrow(() -> new DadosInvalidosException("Dê as estrelas antes de comentar."));
        ultima.alterarComentario(textoOpcional(comentario, "comentario", 500));
        return AvaliacaoDTO.de(ultima);
    }

    @Transactional(readOnly = true)
    public List<AvaliacaoDTO> historico(Long topicoId) {
        Topico topico = topicoRepository.findById(topicoId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Tópico " + topicoId + " não encontrado."));
        acesso.exigirVer(topico.getSecao().getAula());
        return avaliacaoRepository.findByTopicoIdOrderByCriadoEmDesc(topicoId).stream().map(AvaliacaoDTO::de).toList();
    }
}

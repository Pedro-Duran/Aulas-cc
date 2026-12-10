package com.aulascc.service;

import com.aulascc.dto.PainelItemDTO;
import com.aulascc.entity.Aula;
import com.aulascc.entity.Avaliacao;
import com.aulascc.entity.Secao;
import com.aulascc.entity.Topico;
import com.aulascc.entity.Usuario;
import com.aulascc.repository.AulaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

/** Painel do tutor: todos os tópicos de um aluno, dos que mais precisam de atenção para os que menos precisam. */
@Service
public class PainelService {

    private final AulaRepository aulaRepository;
    private final Acesso acesso;

    public PainelService(AulaRepository aulaRepository, Acesso acesso) {
        this.aulaRepository = aulaRepository;
        this.acesso = acesso;
    }

    @Transactional(readOnly = true)
    public List<PainelItemDTO> montar(Long alunoId) {
        acesso.exigirTutor();
        Usuario aluno = acesso.alunoAlvo(alunoId);
        List<PainelItemDTO> itens = new ArrayList<>();
        for (Aula aula : aulaRepository.findByAlunoOrderByNumeroAsc(aluno)) {
            for (Secao secao : aula.getSecoes()) {
                for (Topico t : secao.getTopicos()) {
                    List<Avaliacao> avs = t.getAvaliacoes();
                    Integer primeira = avs.isEmpty() ? null : avs.get(0).getEstrelas();
                    Integer ultima = t.ultimaAvaliacao().map(Avaliacao::getEstrelas).orElse(null);
                    itens.add(new PainelItemDTO(t.getId(), aula.getId(), aula.getNumero(), aula.getTitulo(),
                            secao.getTitulo(), t.getTitulo(), ultima, primeira,
                            Validacoes.media(avs.stream().mapToInt(Avaliacao::getEstrelas)),
                            avs.size(), t.getDicaDiagnostico()));
                }
            }
        }
        // Nota mais baixa primeiro; tópicos ainda não avaliados vão para o fim
        itens.sort(Comparator.comparing(PainelItemDTO::ultimaNota, Comparator.nullsLast(Comparator.naturalOrder()))
                .thenComparing(PainelItemDTO::aulaNumero));
        return itens;
    }
}

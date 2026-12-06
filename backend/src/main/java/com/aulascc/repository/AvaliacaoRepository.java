package com.aulascc.repository;

import com.aulascc.entity.Avaliacao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AvaliacaoRepository extends JpaRepository<Avaliacao, Long> {

    // select * from avaliacao where topico_id = ? order by criado_em desc
    List<Avaliacao> findByTopicoIdOrderByCriadoEmDesc(Long topicoId);
}

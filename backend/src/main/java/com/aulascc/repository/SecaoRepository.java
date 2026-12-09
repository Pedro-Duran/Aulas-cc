package com.aulascc.repository;

import com.aulascc.entity.Secao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface SecaoRepository extends JpaRepository<Secao, Long> {

    List<Secao> findByTituloIn(List<String> titulos);

    /** Move uma seção (com tópicos e avaliações) para outra aula, trocando só a chave estrangeira. */
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query(value = "update secao set aula_id = :aulaId where id = :secaoId", nativeQuery = true)
    int moverParaAula(@Param("secaoId") Long secaoId, @Param("aulaId") Long aulaId);
}

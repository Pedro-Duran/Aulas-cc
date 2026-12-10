package com.aulascc.repository;

import com.aulascc.entity.Secao;
import com.aulascc.entity.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface SecaoRepository extends JpaRepository<Secao, Long> {

    // Só as seções das aulas de um aluno (as de outro aluno nunca se misturam)
    List<Secao> findByTituloInAndAulaAluno(List<String> titulos, Usuario aluno);

    /** Move uma seção (com tópicos e avaliações) para outra aula, trocando só a chave estrangeira. */
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query(value = "update secao set aula_id = :aulaId where id = :secaoId", nativeQuery = true)
    int moverParaAula(@Param("secaoId") Long secaoId, @Param("aulaId") Long aulaId);
}

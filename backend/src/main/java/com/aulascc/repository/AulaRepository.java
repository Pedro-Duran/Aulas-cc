package com.aulascc.repository;

import com.aulascc.entity.Aula;
import com.aulascc.entity.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

/**
 * REPOSITORY: a porta de acesso ao banco.
 *
 * É só uma interface. O Spring Data cria a implementação em tempo de execução
 * e gera o SQL a partir do NOME do método:
 *   existsByAlunoAndNumero(daniel, 7)  ->  select count(*) from aula where aluno_id = ? and numero = 7
 * findAll(), findById(), save() e deleteById() já vêm herdados de JpaRepository.
 */
public interface AulaRepository extends JpaRepository<Aula, Long> {

    List<Aula> findByAlunoOrderByNumeroAsc(Usuario aluno);

    // Aulas de antes do login existir (sem dono)
    List<Aula> findByAlunoIsNull();

    Optional<Aula> findByAlunoAndNumero(Usuario aluno, Integer numero);

    boolean existsByAlunoAndNumero(Usuario aluno, Integer numero);

    boolean existsByAlunoAndNumeroAndIdNot(Usuario aluno, Integer numero, Long id);
}

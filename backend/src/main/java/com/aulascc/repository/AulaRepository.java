package com.aulascc.repository;

import com.aulascc.entity.Aula;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

/**
 * REPOSITORY: a porta de acesso ao banco.
 *
 * É só uma interface. O Spring Data cria a implementação em tempo de execução
 * e gera o SQL a partir do NOME do método:
 *   existsByNumero(7)  ->  select count(*) from aula where numero = 7
 * findAll(), findById(), save() e deleteById() já vêm herdados de JpaRepository.
 */
public interface AulaRepository extends JpaRepository<Aula, Long> {

    List<Aula> findAllByOrderByNumeroAsc();

    Optional<Aula> findByNumero(Integer numero);

    boolean existsByNumero(Integer numero);

    boolean existsByNumeroAndIdNot(Integer numero, Long id);
}

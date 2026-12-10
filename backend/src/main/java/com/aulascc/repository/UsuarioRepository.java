package com.aulascc.repository;

import com.aulascc.entity.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    // select * from usuario where provedor = ? and id_no_provedor = ?
    Optional<Usuario> findByProvedorAndIdNoProvedor(String provedor, String idNoProvedor);

    Optional<Usuario> findByEmailIgnoreCase(String email);

    List<Usuario> findByPapelOrderByNomeAsc(Usuario.Papel papel);
}

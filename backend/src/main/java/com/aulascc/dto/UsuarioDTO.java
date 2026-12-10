package com.aulascc.dto;

import com.aulascc.entity.Usuario;

/** O que a tela sabe sobre um usuário. */
public record UsuarioDTO(Long id, String nome, String email, String fotoUrl, String papel, boolean jaEntrou) {

    public static UsuarioDTO de(Usuario u) {
        return new UsuarioDTO(u.getId(), u.getNome(), u.getEmail(), u.getFotoUrl(), u.getPapel().name(),
                u.getProvedor() != null);
    }
}

package com.aulascc.seguranca;

import com.aulascc.entity.Usuario;
import com.aulascc.exception.NaoAutenticadoException;
import com.aulascc.repository.UsuarioRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.stereotype.Component;

/** Descobre QUEM está fazendo a requisição (a partir da sessão de login). */
@Component
public class UsuarioLogado {

    private final UsuarioRepository usuarioRepository;

    public UsuarioLogado(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    public Usuario atual() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth instanceof OAuth2AuthenticationToken token) {
            return usuarioRepository
                    .findByProvedorAndIdNoProvedor(token.getAuthorizedClientRegistrationId(), token.getName())
                    .orElseThrow(() -> new NaoAutenticadoException("Usuário não encontrado. Entre de novo."));
        }
        throw new NaoAutenticadoException("Faça login para continuar.");
    }
}

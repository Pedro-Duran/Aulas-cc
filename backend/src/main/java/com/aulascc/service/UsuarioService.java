package com.aulascc.service;

import com.aulascc.dto.UsuarioDTO;
import com.aulascc.entity.Usuario;
import com.aulascc.repository.UsuarioRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

/** Cadastro de usuários: o que acontece quando alguém faz login, e quem é tutor. */
@Service
public class UsuarioService {

    private static final Logger log = LoggerFactory.getLogger(UsuarioService.class);

    private final UsuarioRepository usuarioRepository;
    private final Set<String> emailsTutores;

    public UsuarioService(UsuarioRepository usuarioRepository, @Value("${aulascc.tutores:}") String tutores) {
        this.usuarioRepository = usuarioRepository;
        this.emailsTutores = Arrays.stream(tutores.split(","))
                .map(UsuarioService::normalizar).filter(e -> !e.isEmpty()).collect(Collectors.toSet());
        if (emailsTutores.isEmpty()) {
            log.warn("Nenhum tutor configurado (AULASCC_TUTORES). Todo mundo entra como ALUNO.");
        }
    }

    /**
     * Chamado a cada login bem-sucedido no Google/GitHub.
     * 1) já conhecemos esta conta? usa o mesmo usuário;
     * 2) senão, existe um usuário com este e-mail (verificado)? liga a conta a ele;
     * 3) senão, cria um usuário novo.
     */
    @Transactional
    public Usuario registrarLogin(String provedor, String idNoProvedor, String email, boolean emailVerificado,
                                  String nome, String fotoUrl) {
        String emailLimpo = email == null ? null : normalizar(email);
        String emailConfiavel = emailVerificado ? emailLimpo : null;

        Usuario usuario = usuarioRepository.findByProvedorAndIdNoProvedor(provedor, idNoProvedor)
                .or(() -> porEmailSemConta(emailConfiavel))
                .orElse(null);

        if (usuario == null) {
            usuario = Usuario.doLogin(provedor, idNoProvedor, emailConfiavel != null && emailLivre(emailConfiavel) ? emailConfiavel : null);
            log.info("Novo usuário pelo {}: {}", provedor, emailConfiavel);
        } else if (usuario.getProvedor() == null) {
            usuario.vincularConta(provedor, idNoProvedor);
            log.info("Conta {} ligada ao usuário pré-cadastrado {}", provedor, emailConfiavel);
        }

        // O e-mail só é atualizado se ninguém mais o usa (o mesmo e-mail no Google e no GitHub = contas separadas)
        String novoEmail = emailConfiavel != null
                && (emailConfiavel.equals(usuario.getEmail()) || emailLivre(emailConfiavel)) ? emailConfiavel : null;
        String emailFinal = novoEmail != null ? novoEmail : usuario.getEmail();
        Usuario.Papel papel = emailFinal != null && emailsTutores.contains(emailFinal) ? Usuario.Papel.TUTOR : Usuario.Papel.ALUNO;

        usuario.registrarLogin(nome, fotoUrl, novoEmail, papel);
        return usuarioRepository.save(usuario);
    }

    /** Garante que existe um aluno com este e-mail (para o tutor preparar aulas antes do primeiro login). */
    @Transactional
    public Usuario garantirAluno(String email) {
        String limpo = normalizar(email);
        if (limpo.isEmpty() || !limpo.contains("@")) {
            throw new com.aulascc.exception.DadosInvalidosException("Informe um e-mail válido.");
        }
        return usuarioRepository.findByEmailIgnoreCase(limpo)
                .orElseGet(() -> usuarioRepository.save(Usuario.preCadastrado(limpo, null)));
    }

    @Transactional(readOnly = true)
    public List<UsuarioDTO> listarAlunos() {
        return usuarioRepository.findByPapelOrderByNomeAsc(Usuario.Papel.ALUNO).stream().map(UsuarioDTO::de).toList();
    }

    private Optional<Usuario> porEmailSemConta(String email) {
        if (email == null) return Optional.empty();
        return usuarioRepository.findByEmailIgnoreCase(email).filter(u -> u.getProvedor() == null);
    }

    private boolean emailLivre(String email) {
        return usuarioRepository.findByEmailIgnoreCase(email).isEmpty();
    }

    private static String normalizar(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}

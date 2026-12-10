package com.aulascc.seguranca;

import com.aulascc.service.UsuarioService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserRequest;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserService;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

/**
 * O que fazer depois que o Google ou o GitHub confirmam quem é a pessoa.
 *
 * O fluxo OAuth2 (o Spring Security faz quase tudo):
 *   1. o site manda o navegador para /oauth2/authorization/google
 *   2. o Spring redireciona para a tela de login do Google
 *   3. o Google devolve o navegador para /login/oauth2/code/google com um "code"
 *   4. o Spring troca o code por um token e pede os dados da pessoa
 *   5. AQUI: gravamos/atualizamos o usuário no nosso banco
 */
@Component
public class ServicosDeLogin {

    private static final Logger log = LoggerFactory.getLogger(ServicosDeLogin.class);

    private final UsuarioService usuarioService;
    private final OidcUserService google = new OidcUserService();
    private final DefaultOAuth2UserService github = new DefaultOAuth2UserService();
    private final RestClient apiGithub = RestClient.create("https://api.github.com");

    public ServicosDeLogin(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    /** Google usa OpenID Connect: o e-mail e se ele é verificado vêm no próprio token. */
    public OidcUser carregarGoogle(OidcUserRequest pedido) {
        OidcUser pessoa = google.loadUser(pedido);
        usuarioService.registrarLogin("google", pessoa.getSubject(), pessoa.getEmail(),
                Boolean.TRUE.equals(pessoa.getEmailVerified()), pessoa.getFullName(), pessoa.getPicture());
        return pessoa;
    }

    /** GitHub: o e-mail pode estar oculto no perfil, então perguntamos em /user/emails. */
    public OAuth2User carregarGithub(OAuth2UserRequest pedido) {
        OAuth2User pessoa = github.loadUser(pedido);
        String token = pedido.getAccessToken().getTokenValue();

        // Se a consulta falhar, o login segue sem e-mail (a pessoa entra como aluno, sem ligação por e-mail)
        String email = null;
        boolean verificado = false;
        try {
            List<Map<String, Object>> emails = apiGithub.get().uri("/user/emails")
                    .header("Authorization", "Bearer " + token)
                    .header("Accept", "application/vnd.github+json")
                    .header("User-Agent", "aulas-cc")
                    .retrieve().body(new ParameterizedTypeReference<List<Map<String, Object>>>() { });
            if (emails != null) {
                for (Map<String, Object> e : emails) {
                    if (Boolean.TRUE.equals(e.get("primary"))) {
                        email = (String) e.get("email");
                        verificado = Boolean.TRUE.equals(e.get("verified"));
                    }
                }
            }
        } catch (RuntimeException e) {
            log.warn("Não consegui ler os e-mails do GitHub ({}); seguindo sem e-mail", e.getMessage());
        }
        if (pessoa.getName() == null) {
            throw new OAuth2AuthenticationException(new OAuth2Error("sem_id", "O GitHub não informou o id da conta.", null));
        }
        String nome = pessoa.getAttribute("name") != null ? pessoa.getAttribute("name") : pessoa.getAttribute("login");
        usuarioService.registrarLogin("github", pessoa.getName(), email, verificado, nome,
                pessoa.getAttribute("avatar_url"));
        return pessoa;
    }
}

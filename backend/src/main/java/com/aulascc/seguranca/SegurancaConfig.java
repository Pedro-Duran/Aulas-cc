package com.aulascc.seguranca;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.security.web.authentication.logout.HttpStatusReturningLogoutSuccessHandler;
import org.springframework.security.web.authentication.www.BasicAuthenticationFilter;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;

import static org.springframework.security.web.util.matcher.AntPathRequestMatcher.antMatcher;

/**
 * Regras de segurança da API.
 *
 * - /oauth2/** e /login/** : o fluxo de login com Google/GitHub (livre, senão ninguém conseguiria entrar)
 * - /api/**                : só para quem fez login. Sem login, a resposta é 401 (o site mostra a tela "Entrar")
 * - quem é tutor e quem é aluno é decidido nos Services (classe Acesso)
 */
@Configuration
@EnableWebSecurity
public class SegurancaConfig {

    private static final Logger log = LoggerFactory.getLogger(SegurancaConfig.class);

    @Bean
    SecurityFilterChain filtros(HttpSecurity http, ServicosDeLogin login,
                                @Value("${aulascc.frontend-url}") String frontendUrl) throws Exception {
        SimpleUrlAuthenticationSuccessHandler aoEntrar = new SimpleUrlAuthenticationSuccessHandler(frontendUrl + "/");
        aoEntrar.setAlwaysUseDefaultTargetUrl(true);

        http
                .authorizeHttpRequests(regras -> regras
                        .requestMatchers(antMatcher("/oauth2/**"), antMatcher("/login/**"), antMatcher("/error")).permitAll()
                        .anyRequest().authenticated())
                .oauth2Login(oauth -> oauth
                        .userInfoEndpoint(u -> u
                                .oidcUserService(login::carregarGoogle)
                                .userService(login::carregarGithub))
                        .successHandler(aoEntrar)
                        // Falha no login: registra no log e volta para a tela "Entrar".
                        // (O handler padrão guardaria o erro na sessão, que fica no banco e nem sempre aceita esse objeto.)
                        .failureHandler((pedido, resposta, erro) -> {
                            log.warn("Login falhou: {}", erro.getMessage(), erro);
                            resposta.sendRedirect(frontendUrl + "/#/entrar?erro=1");
                        }))
                // API não redireciona para página de login: responde 401 e o JavaScript decide o que mostrar
                .exceptionHandling(e -> e.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
                .logout(sair -> sair
                        .logoutUrl("/logout")
                        .logoutSuccessHandler(new HttpStatusReturningLogoutSuccessHandler()))
                .csrf(csrf -> csrf
                        .csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse())
                        .csrfTokenRequestHandler(new SpaCsrfTokenRequestHandler())
                        .ignoringRequestMatchers(antMatcher("/h2-console/**")))
                .addFilterAfter(new CsrfCookieFilter(), BasicAuthenticationFilter.class)
                .headers(h -> h.frameOptions(f -> f.sameOrigin()))
                .cors(Customizer.withDefaults());
        return http.build();
    }
}

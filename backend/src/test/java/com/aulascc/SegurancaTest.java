package com.aulascc;

import com.aulascc.entity.Usuario;
import com.aulascc.repository.UsuarioRepository;
import com.aulascc.service.UsuarioService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.core.AuthorizationGrantType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import static org.hamcrest.Matchers.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.oauth2Login;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Testa as regras de login e de quem pode fazer o quê.
 * O login do Google/GitHub é simulado (oauth2Login), o resto é a API de verdade com H2 em memória.
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:teste;DB_CLOSE_DELAY=-1",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.show-sql=false",
        "aulascc.tutores=tutor@x.com",
        "aulascc.seed.aluno=daniel@x.com"
})
@AutoConfigureMockMvc
class SegurancaTest {

    @Autowired MockMvc mvc;
    @Autowired UsuarioService usuarioService;
    @Autowired UsuarioRepository usuarioRepository;

    Usuario tutor, daniel, outro;

    @BeforeEach
    void entrar() {
        // Simula os logins: o tutor e um aluno qualquer pelo Google, o Daniel (pré-cadastrado pela carga) pelo GitHub
        tutor = usuarioService.registrarLogin("google", "t1", "tutor@x.com", true, "Pedro", null);
        daniel = usuarioService.registrarLogin("github", "d1", "daniel@x.com", true, "Daniel", null);
        outro = usuarioService.registrarLogin("google", "o1", "outro@x.com", true, "Outro", null);
    }

    static RequestPostProcessor como(Usuario u) {
        ClientRegistration reg = ClientRegistration.withRegistrationId(u.getProvedor())
                .clientId("x").authorizationGrantType(AuthorizationGrantType.AUTHORIZATION_CODE)
                .redirectUri("http://x").authorizationUri("http://x").tokenUri("http://x").build();
        return oauth2Login().clientRegistration(reg).attributes(a -> a.put("sub", u.getIdNoProvedor()))
                .oauth2User(new org.springframework.security.oauth2.core.user.DefaultOAuth2User(
                        java.util.List.of(), java.util.Map.of("sub", u.getIdNoProvedor()), "sub"));
    }

    @Test
    void semLoginResponde401() throws Exception {
        mvc.perform(get("/api/eu")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/aulas")).andExpect(status().isUnauthorized());
    }

    @Test
    void botaoDeLoginRedirecionaParaOGoogleComOEnderecoDoSite() throws Exception {
        mvc.perform(get("/oauth2/authorization/google"))
                .andExpect(status().is3xxRedirection())
                .andExpect(header().string("Location", startsWith("https://accounts.google.com/")))
                .andExpect(header().string("Location", containsString("redirect_uri=http://localhost:5500/login/oauth2/code/google")));
    }

    @Test
    void loginQueFalhaVoltaParaATelaDeEntrarSemErro500() throws Exception {
        mvc.perform(get("/login/oauth2/code/github").param("code", "x").param("state", "y"))
                .andExpect(status().is3xxRedirection())
                .andExpect(header().string("Location", "http://localhost:5500/#/entrar?erro=1"));
    }

    @Test
    void papeisEPreCadastroLigado() throws Exception {
        mvc.perform(get("/api/eu").with(como(tutor))).andExpect(jsonPath("$.papel").value("TUTOR"));
        // O Daniel foi pré-cadastrado pela carga inicial e o login no GitHub ligou a conta ao mesmo usuário
        mvc.perform(get("/api/eu").with(como(daniel)))
                .andExpect(jsonPath("$.papel").value("ALUNO"))
                .andExpect(jsonPath("$.email").value("daniel@x.com"));
        org.junit.jupiter.api.Assertions.assertEquals(1,
                usuarioRepository.findAll().stream().filter(u -> "daniel@x.com".equals(u.getEmail())).count());
    }

    @Test
    void alunoVeSoAsProprias() throws Exception {
        // Daniel tem as aulas da carga inicial (seed)
        mvc.perform(get("/api/aulas").with(como(daniel))).andExpect(jsonPath("$", hasSize(greaterThan(0))));
        // Outro aluno não tem nenhuma, e não pode pedir as do Daniel
        mvc.perform(get("/api/aulas").with(como(outro))).andExpect(jsonPath("$", hasSize(0)));
        mvc.perform(get("/api/aulas?alunoId=" + daniel.getId()).with(como(outro))).andExpect(status().isForbidden());
        Long aulaId = idPrimeiraAulaDoDaniel();
        mvc.perform(get("/api/aulas/" + aulaId).with(como(outro))).andExpect(status().isNotFound());
        mvc.perform(get("/api/aulas/" + aulaId).with(como(daniel))).andExpect(status().isOk());
        // Aluno não abre o painel nem cria aula
        mvc.perform(get("/api/painel?alunoId=" + daniel.getId()).with(como(daniel))).andExpect(status().isForbidden());
        mvc.perform(get("/api/alunos").with(como(daniel))).andExpect(status().isForbidden());
    }

    @Test
    void soOAlunoAvaliaEPrecisaDeCsrf() throws Exception {
        Long topicoId = idPrimeiroTopicoDoDaniel();
        String corpo = "{\"estrelas\":4}";
        // Sem o token CSRF: bloqueado
        mvc.perform(post("/api/topicos/" + topicoId + "/avaliacoes").with(como(daniel))
                .contentType(MediaType.APPLICATION_JSON).content(corpo)).andExpect(status().isForbidden());
        // Daniel com CSRF: ok
        mvc.perform(post("/api/topicos/" + topicoId + "/avaliacoes").with(como(daniel)).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(corpo)).andExpect(status().isCreated());
        // Tutor não avalia no lugar do aluno; outro aluno nem enxerga o tópico
        mvc.perform(post("/api/topicos/" + topicoId + "/avaliacoes").with(como(tutor)).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(corpo)).andExpect(status().isForbidden());
        mvc.perform(post("/api/topicos/" + topicoId + "/avaliacoes").with(como(outro)).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(corpo)).andExpect(status().isNotFound());
        // Tutor vê histórico e painel
        mvc.perform(get("/api/topicos/" + topicoId + "/avaliacoes").with(como(tutor))).andExpect(status().isOk());
        mvc.perform(get("/api/painel?alunoId=" + daniel.getId()).with(como(tutor))).andExpect(status().isOk());
    }

    @Test
    void tutorCadastraAlunoEImportaAulaSoParaEle() throws Exception {
        String resp = mvc.perform(post("/api/alunos").with(como(tutor)).with(csrf())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"email\":\"Novo@X.com\"}"))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.email").value("novo@x.com"))
                .andReturn().getResponse().getContentAsString();
        long novoId = com.jayway.jsonpath.JsonPath.parse(resp).read("$.id", Long.class);
        // Mesmo número 1 que o Daniel já tem: pode, porque é outro aluno
        String aula = "{\"numero\":1,\"titulo\":\"Aula do novo\",\"secoes\":[{\"titulo\":\"S\",\"topicos\":[{\"titulo\":\"T\"}]}]}";
        mvc.perform(post("/api/aulas/importar?alunoId=" + novoId).with(como(tutor)).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(aula)).andExpect(status().isCreated());
        mvc.perform(post("/api/aulas/importar?alunoId=" + novoId).with(como(tutor)).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(aula)).andExpect(status().isConflict());
        mvc.perform(get("/api/aulas?alunoId=" + novoId).with(como(tutor))).andExpect(jsonPath("$", hasSize(1)));
        // Aluno não importa
        mvc.perform(post("/api/aulas/importar?alunoId=" + novoId).with(como(daniel)).with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(aula)).andExpect(status().isForbidden());
        // Tutor sem escolher aluno: 400
        mvc.perform(get("/api/aulas").with(como(tutor))).andExpect(status().isBadRequest());
    }

    private Long idPrimeiraAulaDoDaniel() throws Exception {
        String json = mvc.perform(get("/api/aulas").with(como(daniel))).andReturn().getResponse().getContentAsString();
        return com.jayway.jsonpath.JsonPath.parse(json).read("$[0].id", Long.class);
    }

    private Long idPrimeiroTopicoDoDaniel() throws Exception {
        String json = mvc.perform(get("/api/aulas/" + idPrimeiraAulaDoDaniel()).with(como(daniel)))
                .andReturn().getResponse().getContentAsString();
        return com.jayway.jsonpath.JsonPath.parse(json).read("$.secoes[0].topicos[0].id", Long.class);
    }
}

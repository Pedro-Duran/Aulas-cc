package com.aulascc.config;

import com.aulascc.dto.ImportarAulaDTO;
import com.aulascc.entity.Usuario;
import com.aulascc.service.AulaService;
import com.aulascc.service.UsuarioService;
import org.springframework.beans.factory.annotation.Value;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.stereotype.Component;

import java.io.InputStream;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Comparator;

/**
 * Ao subir, deixa as aulas do aluno AULASCC_SEED_ALUNO (e-mail) iguais aos arquivos src/main/resources/seed/*.json:
 *  - aula nova -> é criada;
 *  - seção que mudou de aula no JSON -> muda de aula levando as avaliações;
 *  - seções e tópicos novos são criados; os existentes têm texto, ordem e referências atualizados;
 *  - seção que saiu de todos os JSONs -> é apagada.
 */
@Component
public class CargaInicial implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(CargaInicial.class);

    private final AulaService aulaService;
    private final UsuarioService usuarioService;
    private final ObjectMapper objectMapper;
    private final String emailAluno;

    public CargaInicial(AulaService aulaService, UsuarioService usuarioService, ObjectMapper objectMapper,
                        @Value("${aulascc.seed.aluno:}") String emailAluno) {
        this.aulaService = aulaService;
        this.usuarioService = usuarioService;
        this.objectMapper = objectMapper;
        this.emailAluno = emailAluno;
    }

    @Override
    public void run(String... args) {
        // Se a carga falhar, o servidor continua no ar (só as aulas do seed não são atualizadas)
        try {
            carregar();
        } catch (Exception e) {
            log.error("Falha ao carregar as aulas de seed/*.json; o servidor segue no ar sem atualizá-las", e);
        }
    }

    private void carregar() throws Exception {
        if (emailAluno == null || emailAluno.isBlank()) {
            log.info("AULASCC_SEED_ALUNO vazio: as aulas de seed/*.json não foram carregadas.");
            return;
        }
        // O aluno pode ainda não ter feito login: ele é pré-cadastrado pelo e-mail
        Usuario aluno = usuarioService.garantirAluno(emailAluno);
        int adotadas = aulaService.adotarAulasSemDono(aluno);
        if (adotadas > 0) log.info("{} aula(s) antiga(s), sem dono, agora são de {}", adotadas, emailAluno);

        Resource[] arquivos = new PathMatchingResourcePatternResolver().getResources("classpath*:seed/*.json");
        Arrays.sort(arquivos, Comparator.comparing(Resource::getFilename));
        List<ImportarAulaDTO> aulas = new ArrayList<>();
        for (Resource arquivo : arquivos) {
            try (InputStream in = arquivo.getInputStream()) {
                aulas.add(objectMapper.readValue(in, ImportarAulaDTO.class));
            }
        }
        // A ordem importa: primeiro todas as aulas existem, depois as seções mudam de aula,
        // depois cada aula é atualizada e só no fim sai o que não está mais em nenhum JSON.
        for (ImportarAulaDTO a : aulas) {
            if (aulaService.garantirAula(aluno, a)) log.info("Aula {} criada", a.numero());
        }
        for (ImportarAulaDTO a : aulas) {
            int n = aulaService.trazerSecoesDeOutrasAulas(aluno, a);
            if (n > 0) log.info("Aula {}: {} seção(ões) vieram de outra aula, com as avaliações", a.numero(), n);
        }
        for (ImportarAulaDTO a : aulas) {
            var r = aulaService.sincronizarConteudo(aluno, a);
            if (r.mudouAlgo()) {
                log.info("Aula {} sincronizada: {} seção(ões) nova(s), {} atualizada(s), {} tópico(s) novo(s), {} atualizado(s)",
                        a.numero(), r.secoesNovas(), r.secoesAtualizadas(), r.topicosNovos(), r.topicosAtualizados());
            }
        }
        for (ImportarAulaDTO a : aulas) {
            List<String> removidas = aulaService.removerSecoesForaDoJson(aluno, a);
            if (!removidas.isEmpty()) log.info("Aula {}: seções removidas: {}", a.numero(), removidas);
        }
    }
}

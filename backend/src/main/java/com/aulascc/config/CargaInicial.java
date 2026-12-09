package com.aulascc.config;

import com.aulascc.dto.ImportarAulaDTO;
import com.aulascc.repository.AulaRepository;
import com.aulascc.service.AulaService;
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
 * Ao subir, deixa o banco igual aos arquivos src/main/resources/seed/*.json:
 *  - aula nova -> é criada;
 *  - seção que mudou de aula no JSON -> muda de aula levando as avaliações;
 *  - seções e tópicos novos são criados; os existentes têm texto, ordem e referências atualizados;
 *  - seção que saiu de todos os JSONs -> é apagada.
 */
@Component
public class CargaInicial implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(CargaInicial.class);

    private final AulaRepository aulaRepository;
    private final AulaService aulaService;
    private final ObjectMapper objectMapper;

    public CargaInicial(AulaRepository aulaRepository, AulaService aulaService, ObjectMapper objectMapper) {
        this.aulaRepository = aulaRepository;
        this.aulaService = aulaService;
        this.objectMapper = objectMapper;
    }

    @Override
    public void run(String... args) throws Exception {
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
            if (aulaService.garantirAula(a)) log.info("Aula {} criada", a.numero());
        }
        for (ImportarAulaDTO a : aulas) {
            int n = aulaService.trazerSecoesDeOutrasAulas(a);
            if (n > 0) log.info("Aula {}: {} seção(ões) vieram de outra aula, com as avaliações", a.numero(), n);
        }
        for (ImportarAulaDTO a : aulas) {
            var r = aulaService.sincronizarConteudo(a);
            if (r.mudouAlgo()) {
                log.info("Aula {} sincronizada: {} seção(ões) nova(s), {} atualizada(s), {} tópico(s) novo(s), {} atualizado(s)",
                        a.numero(), r.secoesNovas(), r.secoesAtualizadas(), r.topicosNovos(), r.topicosAtualizados());
            }
        }
        for (ImportarAulaDTO a : aulas) {
            List<String> removidas = aulaService.removerSecoesForaDoJson(a);
            if (!removidas.isEmpty()) log.info("Aula {}: seções removidas: {}", a.numero(), removidas);
        }
    }
}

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
import java.util.Arrays;
import java.util.Comparator;

/**
 * Ao subir, lê as aulas em src/main/resources/seed/*.json:
 *  - aula nova      -> cadastra inteira;
 *  - aula que existe -> atualiza só o texto e as referências das seções (as avaliações ficam).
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
        for (Resource arquivo : arquivos) {
            try (InputStream in = arquivo.getInputStream()) {
                ImportarAulaDTO aula = objectMapper.readValue(in, ImportarAulaDTO.class);
                if (!aulaRepository.existsByNumero(aula.numero())) {
                    aulaService.importar(aula);
                    log.info("Aula {} carregada de {}", aula.numero(), arquivo.getFilename());
                } else {
                    var r = aulaService.sincronizarConteudo(aula);
                    if (r.mudouAlgo()) {
                        log.info("Aula {} sincronizada com {}: {} seção(ões) nova(s), {} atualizada(s), "
                                        + "{} tópico(s) novo(s), {} atualizado(s). Avaliações mantidas.",
                                aula.numero(), arquivo.getFilename(), r.secoesNovas(), r.secoesAtualizadas(),
                                r.topicosNovos(), r.topicosAtualizados());
                    }
                }
            }
        }
    }
}

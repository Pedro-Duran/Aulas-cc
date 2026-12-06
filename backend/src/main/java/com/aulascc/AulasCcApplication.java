package com.aulascc;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Ponto de partida da API.
 *
 * O Spring varre o pacote com.aulascc, encontra as classes anotadas
 * (@RestController, @Service, @Repository, @Entity...) e liga umas às outras.
 */
@SpringBootApplication
public class AulasCcApplication {

    public static void main(String[] args) {
        SpringApplication.run(AulasCcApplication.class, args);
    }
}

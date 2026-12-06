package com.aulascc.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * O frontend roda em outra porta (5500). Por segurança, o navegador bloqueia
 * chamadas entre origens diferentes, a menos que a API diga que permite (CORS).
 */
@Configuration
public class CorsConfig implements WebMvcConfigurer {

    @Value("${aulascc.cors.origens}")
    private String[] origens;

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins(origens)
                .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE");
    }
}

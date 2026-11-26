package com.quipux.api.config;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import java.time.Duration;

@Validated
@ConfigurationProperties("app.jwt")
public record JwtProperties(
        @NotBlank
        @Size(min = 32, message = "debe tener al menos 32 caracteres (256 bits) para HS256")
        String secret,
        @NotNull Duration expiracion,
        @NotBlank String emisor) {
}

package com.quipux.api.config;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties("app.usuarios")
public record UsuariosProperties(
        @Valid @NotNull Credencial user,
        @Valid @NotNull Credencial admin) {

    public record Credencial(@NotBlank String nombre, @NotBlank String password) {
    }
}

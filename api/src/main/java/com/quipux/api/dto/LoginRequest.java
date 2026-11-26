package com.quipux.api.dto;

import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
        @NotBlank(message = "El usuario es obligatorio") String usuario,
        @NotBlank(message = "La contraseña es obligatoria") String contrasena) {

    @Override
    public String toString() {
        // Evita que la contraseña termine en un log
        return "LoginRequest[usuario=" + usuario + ", contrasena=****]";
    }
}

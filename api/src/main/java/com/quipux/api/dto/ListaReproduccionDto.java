package com.quipux.api.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Representación JSON de una lista de reproducción, tal como la define el contrato.
 * Se usa tanto para la petición como para la respuesta.
 */
public record ListaReproduccionDto(
        @NotBlank(message = "El nombre de la lista es obligatorio")
        String nombre,
        String descripcion,
        List<@NotNull(message = "Una canción no puede ser null") @Valid CancionDto> canciones) {

    public ListaReproduccionDto {
        // Copia defensiva que admite null para que @NotNull pueda reportarlo como 400
        canciones = canciones == null
                ? List.of()
                : Collections.unmodifiableList(new ArrayList<>(canciones));
    }
}

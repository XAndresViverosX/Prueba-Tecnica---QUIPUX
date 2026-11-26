package com.quipux.api.dto;

import com.quipux.api.entity.ListaReproduccion;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Representación JSON de una lista de reproducción, tal como la define el contrato.
 * Se usa tanto para la petición como para la respuesta.
 */
public record ListaReproduccionDto(
        @NotBlank(message = "El nombre de la lista es obligatorio")
        // El nombre viaja en la URL (/lists/{listName}) y Tomcat rechaza %2F y %5C,
        // así que una lista con / o \ quedaría creada pero inaccesible.
        @Pattern(regexp = "[^/\\\\]*", message = "El nombre de la lista no puede contener / ni \\")
        // Las longitudes son las de las columnas: si se pasan, la base rechaza el insert
        @Size(max = ListaReproduccion.LONGITUD_NOMBRE,
                message = "El nombre de la lista no puede superar {max} caracteres")
        String nombre,
        @Size(max = ListaReproduccion.LONGITUD_DESCRIPCION,
                message = "La descripción no puede superar {max} caracteres")
        String descripcion,
        List<@NotNull(message = "Una canción no puede ser null") @Valid CancionDto> canciones) {

    public ListaReproduccionDto {
        // Copia defensiva que admite null para que @NotNull pueda reportarlo como 400
        canciones = canciones == null
                ? List.of()
                : Collections.unmodifiableList(new ArrayList<>(canciones));
    }
}

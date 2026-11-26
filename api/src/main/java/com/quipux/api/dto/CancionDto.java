package com.quipux.api.dto;

import com.quipux.api.entity.Cancion;
import jakarta.validation.constraints.Size;

/** Las longitudes máximas son las de las columnas de la tabla cancion. */
public record CancionDto(
        @Size(max = Cancion.LONGITUD_CAMPO, message = "El título no puede superar {max} caracteres")
        String titulo,
        @Size(max = Cancion.LONGITUD_CAMPO, message = "El artista no puede superar {max} caracteres")
        String artista,
        @Size(max = Cancion.LONGITUD_CAMPO, message = "El álbum no puede superar {max} caracteres")
        String album,
        @Size(max = Cancion.LONGITUD_CAMPO, message = "El año no puede superar {max} caracteres")
        String anno,
        @Size(max = Cancion.LONGITUD_CAMPO, message = "El género no puede superar {max} caracteres")
        String genero) {
}

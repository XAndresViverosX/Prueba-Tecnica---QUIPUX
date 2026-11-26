package com.quipux.api.dto;

public record CancionDto(
        String titulo,
        String artista,
        String album,
        String anno,
        String genero) {
}

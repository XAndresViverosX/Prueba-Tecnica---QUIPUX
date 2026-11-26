package com.quipux.api.mapper;

import com.quipux.api.dto.CancionDto;
import com.quipux.api.dto.ListaReproduccionDto;
import com.quipux.api.entity.Cancion;
import com.quipux.api.entity.ListaReproduccion;
import org.springframework.stereotype.Component;

@Component
public class ListaReproduccionMapper {

    public ListaReproduccion toEntity(ListaReproduccionDto dto) {
        ListaReproduccion lista = new ListaReproduccion(dto.nombre(), dto.descripcion());
        dto.canciones().forEach(c -> lista.agregarCancion(
                new Cancion(c.titulo(), c.artista(), c.album(), c.anno(), c.genero())));
        return lista;
    }

    public ListaReproduccionDto toDto(ListaReproduccion lista) {
        return new ListaReproduccionDto(
                lista.getNombre(),
                lista.getDescripcion(),
                lista.getCanciones().stream().map(this::toDto).toList());
    }

    private CancionDto toDto(Cancion cancion) {
        return new CancionDto(
                cancion.getTitulo(),
                cancion.getArtista(),
                cancion.getAlbum(),
                cancion.getAnno(),
                cancion.getGenero());
    }
}

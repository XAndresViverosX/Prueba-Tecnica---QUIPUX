package com.quipux.api.service;

import com.quipux.api.dto.ListaReproduccionDto;
import com.quipux.api.entity.ListaReproduccion;
import com.quipux.api.exception.ListaDuplicadaException;
import com.quipux.api.exception.ListaNoEncontradaException;
import com.quipux.api.mapper.ListaReproduccionMapper;
import com.quipux.api.repository.ListaReproduccionRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class ListaReproduccionService {

    private final ListaReproduccionRepository repository;
    private final ListaReproduccionMapper mapper;

    public ListaReproduccionService(ListaReproduccionRepository repository, ListaReproduccionMapper mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }

    @Transactional
    public ListaReproduccionDto crear(ListaReproduccionDto dto) {
        if (repository.existsByNombre(dto.nombre())) {
            throw new ListaDuplicadaException(dto.nombre());
        }
        try {
            // saveAndFlush para que la restricción unique salte aquí si dos
            // peticiones con el mismo nombre llegan al mismo tiempo
            ListaReproduccion guardada = repository.saveAndFlush(mapper.toEntity(dto));
            return mapper.toDto(guardada);
        } catch (DataIntegrityViolationException ex) {
            throw new ListaDuplicadaException(dto.nombre());
        }
    }

    public List<ListaReproduccionDto> listar() {
        return repository.findAllConCanciones().stream()
                .map(mapper::toDto)
                .toList();
    }

    public ListaReproduccionDto obtener(String nombre) {
        return mapper.toDto(buscar(nombre));
    }

    @Transactional
    public void eliminar(String nombre) {
        repository.delete(buscar(nombre));
    }

    private ListaReproduccion buscar(String nombre) {
        return repository.findByNombreConCanciones(nombre)
                .orElseThrow(() -> new ListaNoEncontradaException(nombre));
    }
}

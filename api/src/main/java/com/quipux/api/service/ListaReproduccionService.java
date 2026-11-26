package com.quipux.api.service;

import com.quipux.api.dto.ListaReproduccionDto;
import com.quipux.api.entity.ListaReproduccion;
import com.quipux.api.exception.ListaDuplicadaException;
import com.quipux.api.exception.ListaNoEncontradaException;
import com.quipux.api.mapper.ListaReproduccionMapper;
import com.quipux.api.repository.ListaReproduccionRepository;
import org.hibernate.exception.ConstraintViolationException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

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
            // Solo la restricción unique del nombre significa "ya existe". Cualquier
            // otra violación (longitud, nulos...) es un error distinto y se propaga.
            if (violaNombreUnico(ex)) {
                throw new ListaDuplicadaException(dto.nombre());
            }
            throw ex;
        }
    }

    /** Busca en la causa la violación de la restricción {@code uk_lista_nombre}. */
    private static boolean violaNombreUnico(DataIntegrityViolationException ex) {
        for (Throwable causa = ex; causa != null; causa = causa.getCause()) {
            if (causa instanceof ConstraintViolationException violacion) {
                String restriccion = violacion.getConstraintName();
                return restriccion != null && restriccion.toLowerCase(Locale.ROOT)
                        .contains(ListaReproduccion.RESTRICCION_NOMBRE_UNICO);
            }
        }
        return false;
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

package com.quipux.api.service;

import com.quipux.api.dto.CancionDto;
import com.quipux.api.dto.ListaReproduccionDto;
import com.quipux.api.entity.Cancion;
import com.quipux.api.entity.ListaReproduccion;
import com.quipux.api.exception.ListaDuplicadaException;
import com.quipux.api.exception.ListaNoEncontradaException;
import com.quipux.api.mapper.ListaReproduccionMapper;
import com.quipux.api.repository.ListaReproduccionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.hibernate.exception.ConstraintViolationException;
import org.springframework.dao.DataIntegrityViolationException;

import java.sql.SQLException;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ListaReproduccionServiceTest {

    @Mock
    private ListaReproduccionRepository repository;

    private ListaReproduccionService service;

    @BeforeEach
    void setUp() {
        service = new ListaReproduccionService(repository, new ListaReproduccionMapper());
    }

    @Test
    void crearGuardaLaListaConSusCanciones() {
        ListaReproduccionDto dto = new ListaReproduccionDto("Lista 1", "Rock",
                List.of(new CancionDto("Song", "Artista", "Album", "1999", "Rock")));
        when(repository.existsByNombre("Lista 1")).thenReturn(false);
        when(repository.saveAndFlush(any(ListaReproduccion.class))).thenAnswer(inv -> inv.getArgument(0));

        ListaReproduccionDto creada = service.crear(dto);

        assertThat(creada).isEqualTo(dto);
    }

    @Test
    void crearConNombreExistenteLanzaDuplicada() {
        when(repository.existsByNombre("Lista 1")).thenReturn(true);

        assertThatThrownBy(() -> service.crear(new ListaReproduccionDto("Lista 1", null, null)))
                .isInstanceOf(ListaDuplicadaException.class);
        verify(repository, never()).saveAndFlush(any());
    }

    @Test
    void crearTraduceViolacionDeUnicidadADuplicada() {
        when(repository.existsByNombre("Lista 1")).thenReturn(false);
        // Misma causa que produce H2 cuando dos POST con el mismo nombre llegan a la vez
        when(repository.saveAndFlush(any(ListaReproduccion.class)))
                .thenThrow(new DataIntegrityViolationException("unique", new ConstraintViolationException(
                        "duplicado", new SQLException(), "PUBLIC.UK_LISTA_NOMBRE INDEX PUBLIC.UK_LISTA_NOMBRE_INDEX_F")));

        assertThatThrownBy(() -> service.crear(new ListaReproduccionDto("Lista 1", null, null)))
                .isInstanceOf(ListaDuplicadaException.class);
    }

    @Test
    void listarDevuelveTodasLasListas() {
        when(repository.findAllConCanciones()).thenReturn(List.of(
                new ListaReproduccion("A", null), new ListaReproduccion("B", null)));

        assertThat(service.listar()).extracting(ListaReproduccionDto::nombre).containsExactly("A", "B");
    }

    @Test
    void obtenerDevuelveLaListaConCanciones() {
        ListaReproduccion lista = new ListaReproduccion("Lista 1", "desc");
        lista.agregarCancion(new Cancion("T", "A", "Al", "2000", "Pop"));
        when(repository.findByNombreConCanciones("Lista 1")).thenReturn(Optional.of(lista));

        ListaReproduccionDto dto = service.obtener("Lista 1");

        assertThat(dto.canciones()).containsExactly(new CancionDto("T", "A", "Al", "2000", "Pop"));
    }

    @Test
    void obtenerInexistenteLanzaNoEncontrada() {
        when(repository.findByNombreConCanciones("X")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.obtener("X")).isInstanceOf(ListaNoEncontradaException.class);
    }

    @Test
    void eliminarBorraLaLista() {
        ListaReproduccion lista = new ListaReproduccion("Lista 1", null);
        when(repository.findByNombreConCanciones("Lista 1")).thenReturn(Optional.of(lista));

        service.eliminar("Lista 1");

        verify(repository).delete(lista);
    }

    @Test
    void eliminarInexistenteLanzaNoEncontrada() {
        when(repository.findByNombreConCanciones("X")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.eliminar("X")).isInstanceOf(ListaNoEncontradaException.class);
        verify(repository, never()).delete(any());
    }
}

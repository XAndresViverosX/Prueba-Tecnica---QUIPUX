package com.quipux.api.repository;

import com.quipux.api.entity.ListaReproduccion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ListaReproduccionRepository extends JpaRepository<ListaReproduccion, Long> {

    /** Trae la lista y sus canciones en una sola consulta (evita N+1). */
    @Query("select l from ListaReproduccion l left join fetch l.canciones where l.nombre = :nombre")
    Optional<ListaReproduccion> findByNombreConCanciones(@Param("nombre") String nombre);

    /** Trae todas las listas con sus canciones en una sola consulta (evita N+1). */
    @Query("select distinct l from ListaReproduccion l left join fetch l.canciones order by l.id")
    List<ListaReproduccion> findAllConCanciones();

    boolean existsByNombre(String nombre);
}

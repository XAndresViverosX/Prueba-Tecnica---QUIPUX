package com.quipux.api.repository;

import com.quipux.api.entity.Cancion;
import com.quipux.api.entity.ListaReproduccion;
import jakarta.persistence.EntityManager;
import org.hibernate.Hibernate;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.dao.DataIntegrityViolationException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@DataJpaTest
class ListaReproduccionRepositoryTest {

    @Autowired
    private ListaReproduccionRepository repository;

    @Autowired
    private EntityManager em;

    @Test
    void findByNombreConCancionesCargaLasCancionesEnOrden() {
        ListaReproduccion lista = new ListaReproduccion("Lista 1", "desc");
        lista.agregarCancion(new Cancion("Primera", "A", "X", "2000", "Rock"));
        lista.agregarCancion(new Cancion("Segunda", "B", "Y", "2001", "Pop"));
        repository.saveAndFlush(lista);
        em.clear();

        ListaReproduccion encontrada = repository.findByNombreConCanciones("Lista 1").orElseThrow();
        em.detach(encontrada);

        // Si no vinieran con JOIN FETCH, la colección quedaría sin inicializar
        assertThat(Hibernate.isInitialized(encontrada.getCanciones())).isTrue();
        assertThat(encontrada.getCanciones()).extracting(Cancion::getTitulo)
                .containsExactly("Primera", "Segunda");
    }

    @Test
    void findAllConCancionesNoDuplicaListas() {
        ListaReproduccion lista = new ListaReproduccion("Lista 1", null);
        lista.agregarCancion(new Cancion("A", null, null, null, null));
        lista.agregarCancion(new Cancion("B", null, null, null, null));
        repository.saveAndFlush(lista);
        repository.saveAndFlush(new ListaReproduccion("Lista 2", null));
        em.clear();

        assertThat(repository.findAllConCanciones()).extracting(ListaReproduccion::getNombre)
                .containsExactly("Lista 1", "Lista 2");
    }

    @Test
    void eliminarListaBorraSusCanciones() {
        ListaReproduccion lista = new ListaReproduccion("Lista 1", null);
        lista.agregarCancion(new Cancion("A", null, null, null, null));
        repository.saveAndFlush(lista);
        em.clear();

        repository.delete(repository.findByNombreConCanciones("Lista 1").orElseThrow());
        repository.flush();

        Long canciones = em.createQuery("select count(c) from Cancion c", Long.class).getSingleResult();
        assertThat(canciones).isZero();
    }

    @Test
    void nombreDuplicadoViolaLaRestriccionUnica() {
        repository.saveAndFlush(new ListaReproduccion("Lista 1", null));

        assertThatThrownBy(() -> repository.saveAndFlush(new ListaReproduccion("Lista 1", null)))
                .isInstanceOf(DataIntegrityViolationException.class);
    }
}

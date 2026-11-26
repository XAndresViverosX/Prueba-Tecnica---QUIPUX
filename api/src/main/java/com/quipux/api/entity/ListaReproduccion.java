package com.quipux.api.entity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Entity
@Table(
        name = "lista_reproduccion",
        // Con nombre propio para poder reconocer esta violación y responder 409
        uniqueConstraints = @UniqueConstraint(name = ListaReproduccion.RESTRICCION_NOMBRE_UNICO, columnNames = "nombre"))
public class ListaReproduccion {

    public static final String RESTRICCION_NOMBRE_UNICO = "uk_lista_nombre";
    public static final int LONGITUD_NOMBRE = 255;
    public static final int LONGITUD_DESCRIPCION = 1000;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = LONGITUD_NOMBRE)
    private String nombre;

    @Column(length = LONGITUD_DESCRIPCION)
    private String descripcion;

    @OneToMany(mappedBy = "lista", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id")
    private List<Cancion> canciones = new ArrayList<>();

    protected ListaReproduccion() {
        // Requerido por JPA
    }

    public ListaReproduccion(String nombre, String descripcion) {
        this.nombre = nombre;
        this.descripcion = descripcion;
    }

    public void agregarCancion(Cancion cancion) {
        cancion.asignarLista(this);
        canciones.add(cancion);
    }

    public Long getId() {
        return id;
    }

    public String getNombre() {
        return nombre;
    }

    public String getDescripcion() {
        return descripcion;
    }

    public List<Cancion> getCanciones() {
        return Collections.unmodifiableList(canciones);
    }
}

package com.quipux.api.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "cancion")
public class Cancion {

    /** Longitud máxima de cada campo de texto de la canción. */
    public static final int LONGITUD_CAMPO = 255;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = LONGITUD_CAMPO)
    private String titulo;
    @Column(length = LONGITUD_CAMPO)
    private String artista;
    @Column(length = LONGITUD_CAMPO)
    private String album;
    @Column(length = LONGITUD_CAMPO)
    private String anno;
    @Column(length = LONGITUD_CAMPO)
    private String genero;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "lista_id", nullable = false)
    private ListaReproduccion lista;

    protected Cancion() {
        // Requerido por JPA
    }

    public Cancion(String titulo, String artista, String album, String anno, String genero) {
        this.titulo = titulo;
        this.artista = artista;
        this.album = album;
        this.anno = anno;
        this.genero = genero;
    }

    void asignarLista(ListaReproduccion lista) {
        this.lista = lista;
    }

    public Long getId() {
        return id;
    }

    public String getTitulo() {
        return titulo;
    }

    public String getArtista() {
        return artista;
    }

    public String getAlbum() {
        return album;
    }

    public String getAnno() {
        return anno;
    }

    public String getGenero() {
        return genero;
    }

    public ListaReproduccion getLista() {
        return lista;
    }
}

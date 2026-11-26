package com.quipux.api.controller;

import com.quipux.api.config.SecurityConfig;
import com.quipux.api.dto.CancionDto;
import com.quipux.api.dto.ListaReproduccionDto;
import com.quipux.api.exception.ListaDuplicadaException;
import com.quipux.api.exception.ListaNoEncontradaException;
import com.quipux.api.service.ListaReproduccionService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import java.util.List;

import static org.hamcrest.Matchers.endsWith;
import static org.hamcrest.Matchers.hasSize;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ListaReproduccionController.class)
@Import(SecurityConfig.class)
@ActiveProfiles("test")
class ListaReproduccionControllerTest {

    private static final String LISTA_JSON = """
            {
              "nombre": "Lista 1",
              "descripcion": "Lista de canciones de Spotify",
              "canciones": [
                {"titulo": "Song", "artista": "Artista", "album": "Album", "anno": "1999", "genero": "Rock"}
              ]
            }
            """;

    private static final ListaReproduccionDto LISTA = new ListaReproduccionDto(
            "Lista 1", "Lista de canciones de Spotify",
            List.of(new CancionDto("Song", "Artista", "Album", "1999", "Rock")));

    /** Token de un usuario con rol USER (solo lectura). */
    private static RequestPostProcessor comoUser() {
        return jwt().authorities(new SimpleGrantedAuthority("ROLE_USER"));
    }

    /** Token de un usuario con rol ADMIN (lectura y escritura). */
    private static RequestPostProcessor comoAdmin() {
        return jwt().authorities(new SimpleGrantedAuthority("ROLE_ADMIN"));
    }

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private ListaReproduccionService service;

    @Test
    void postCreaYDevuelve201ConLocationYBody() throws Exception {
        when(service.crear(LISTA)).thenReturn(LISTA);

        mvc.perform(post("/lists").contentType(MediaType.APPLICATION_JSON).content(LISTA_JSON).with(comoAdmin()))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", endsWith("/lists/Lista%201")))
                .andExpect(jsonPath("$.nombre").value("Lista 1"))
                .andExpect(jsonPath("$.descripcion").value("Lista de canciones de Spotify"))
                .andExpect(jsonPath("$.canciones[0].titulo").value("Song"))
                .andExpect(jsonPath("$.canciones[0].anno").value("1999"));
    }

    @Test
    void postConNombreNullDevuelve400() throws Exception {
        mvc.perform(post("/lists").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\": null, \"descripcion\": \"x\"}").with(comoAdmin()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errores.nombre").exists());
        verify(service, never()).crear(any());
    }

    @Test
    void postConNombreVacioDevuelve400() throws Exception {
        mvc.perform(post("/lists").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\": \"   \"}").with(comoAdmin()))
                .andExpect(status().isBadRequest());
        verify(service, never()).crear(any());
    }

    @Test
    void postConCancionNullDevuelve400() throws Exception {
        mvc.perform(post("/lists").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\": \"Lista 1\", \"canciones\": [null]}").with(comoAdmin()))
                .andExpect(status().isBadRequest());
        verify(service, never()).crear(any());
    }

    @Test
    void postConJsonMalFormadoDevuelve400() throws Exception {
        mvc.perform(post("/lists").contentType(MediaType.APPLICATION_JSON).content("{nombre").with(comoAdmin()))
                .andExpect(status().isBadRequest());
    }

    @Test
    void postConNombreRepetidoDevuelve409() throws Exception {
        when(service.crear(any())).thenThrow(new ListaDuplicadaException("Lista 1"));

        mvc.perform(post("/lists").contentType(MediaType.APPLICATION_JSON).content(LISTA_JSON).with(comoAdmin()))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));
    }

    @Test
    void getDevuelveTodasLasListas() throws Exception {
        when(service.listar()).thenReturn(List.of(LISTA));

        mvc.perform(get("/lists").with(comoUser()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].nombre").value("Lista 1"));
    }

    @Test
    void getPorNombreDevuelveLaLista() throws Exception {
        when(service.obtener("Lista 1")).thenReturn(LISTA);

        mvc.perform(get("/lists/{listName}", "Lista 1").with(comoUser()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nombre").value("Lista 1"))
                .andExpect(jsonPath("$.canciones", hasSize(1)));
    }

    @Test
    void getPorNombreInexistenteDevuelve404() throws Exception {
        when(service.obtener("X")).thenThrow(new ListaNoEncontradaException("X"));

        mvc.perform(get("/lists/{listName}", "X").with(comoUser()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void deleteDevuelve204() throws Exception {
        mvc.perform(delete("/lists/{listName}", "Lista 1").with(comoAdmin()))
                .andExpect(status().isNoContent());
        verify(service).eliminar("Lista 1");
    }

    @Test
    void deleteInexistenteDevuelve404() throws Exception {
        doThrow(new ListaNoEncontradaException("X")).when(service).eliminar("X");

        mvc.perform(delete("/lists/{listName}", "X").with(comoAdmin()))
                .andExpect(status().isNotFound());
    }
}

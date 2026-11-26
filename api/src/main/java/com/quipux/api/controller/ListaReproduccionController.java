package com.quipux.api.controller;

import com.quipux.api.dto.ListaReproduccionDto;
import com.quipux.api.service.ListaReproduccionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/lists")
public class ListaReproduccionController {

    private final ListaReproduccionService service;

    public ListaReproduccionController(ListaReproduccionService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<ListaReproduccionDto> crear(@Valid @RequestBody ListaReproduccionDto dto) {
        ListaReproduccionDto creada = service.crear(dto);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{listName}")
                .buildAndExpand(creada.nombre())
                .encode()
                .toUri();
        return ResponseEntity.created(location).body(creada);
    }

    @GetMapping
    public List<ListaReproduccionDto> listar() {
        return service.listar();
    }

    @GetMapping("/{listName}")
    public ListaReproduccionDto obtener(@PathVariable String listName) {
        return service.obtener(listName);
    }

    @DeleteMapping("/{listName}")
    public ResponseEntity<Void> eliminar(@PathVariable String listName) {
        service.eliminar(listName);
        return ResponseEntity.noContent().build();
    }
}

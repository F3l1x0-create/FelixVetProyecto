
package com.FelixVet.demo.controller;

import com.FelixVet.demo.entity.Categoria;
import com.FelixVet.demo.service.CategoriaService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categorias")
@CrossOrigin(origins = "*")
public class CategoriaController {

    private final CategoriaService categoriaService;

    public CategoriaController(CategoriaService categoriaService) {
        this.categoriaService = categoriaService;
    }

    @GetMapping
    public ResponseEntity<List<Categoria>> listarCategorias() {
        return ResponseEntity.ok(categoriaService.listarCategorias());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Categoria> buscarCategoria(@PathVariable Long id) {
        return ResponseEntity.ok(categoriaService.buscarCategoria(id));
    }

    @PostMapping
    public ResponseEntity<Categoria> guardarCategoria(
            @RequestBody Categoria categoria) {

        return ResponseEntity.ok(
                categoriaService.guardarCategoria(categoria)
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<Categoria> actualizarCategoria(
            @PathVariable Long id,
            @RequestBody Categoria categoria) {

        Categoria categoriaExistente =
                categoriaService.buscarCategoria(id);

        categoriaExistente.setNombre(categoria.getNombre());

        return ResponseEntity.ok(
                categoriaService.guardarCategoria(categoriaExistente)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarCategoria(@PathVariable Long id) {
        categoriaService.eliminarCategoria(id);
        return ResponseEntity.noContent().build();
    }
}

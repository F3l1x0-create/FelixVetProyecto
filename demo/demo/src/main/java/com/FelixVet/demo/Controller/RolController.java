
package com.FelixVet.demo.controller;

import com.FelixVet.demo.entity.Rol;
import com.FelixVet.demo.service.RolService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/roles")
@CrossOrigin(origins = "*")
public class RolController {

    private final RolService rolService;

    public RolController(RolService rolService) {
        this.rolService = rolService;
    }

    @GetMapping
    public ResponseEntity<List<Rol>> listarRoles() {
        return ResponseEntity.ok(rolService.listarRoles());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Rol> buscarRol(@PathVariable Long id) {
        return ResponseEntity.ok(rolService.buscarRol(id));
    }

    @PostMapping
    public ResponseEntity<Rol> guardarRol(@RequestBody Rol rol) {
        return ResponseEntity.ok(rolService.guardarRol(rol));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Rol> actualizarRol(
            @PathVariable Long id,
            @RequestBody Rol rol) {

        Rol rolExistente = rolService.buscarRol(id);
        rolExistente.setNombre(rol.getNombre());

        return ResponseEntity.ok(
                rolService.guardarRol(rolExistente)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarRol(@PathVariable Long id) {
        rolService.eliminarRol(id);
        return ResponseEntity.noContent().build();
    }
}

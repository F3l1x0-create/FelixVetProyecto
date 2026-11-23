
package com.FelixVet.demo.service;

import com.FelixVet.demo.entity.Rol;
import com.FelixVet.demo.repository.RolRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RolService {

    private final RolRepository rolRepository;

    public RolService(RolRepository rolRepository) {
        this.rolRepository = rolRepository;
    }

    public List<Rol> listarRoles() {
        return rolRepository.findAll();
    }

    public Rol buscarRol(Long id) {
        return rolRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Rol no encontrado"));
    }

    public Rol guardarRol(Rol rol) {
        return rolRepository.save(rol);
    }

    public void eliminarRol(Long id) {
        rolRepository.deleteById(id);
    }
}

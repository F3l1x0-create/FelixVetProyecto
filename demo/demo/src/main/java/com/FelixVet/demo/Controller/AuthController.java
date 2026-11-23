
package com.FelixVet.demo.controller;

import com.FelixVet.demo.JwtService;
import com.FelixVet.demo.entity.Rol;
import com.FelixVet.demo.entity.Usuario;
import com.FelixVet.demo.repository.RolRepository;
import com.FelixVet.demo.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final UsuarioRepository usuarioRepository;
    private final RolRepository rolRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(
            UsuarioRepository usuarioRepository,
            RolRepository rolRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.usuarioRepository = usuarioRepository;
        this.rolRepository = rolRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/registro")
    public ResponseEntity<?> registrarUsuario(
            @RequestBody Usuario usuario) {

        if (usuario.getNombre() == null
                || usuario.getNombre().isBlank()
                || usuario.getEmail() == null
                || usuario.getEmail().isBlank()
                || usuario.getPassword() == null
                || usuario.getPassword().length() < 8) {

            return ResponseEntity.badRequest().body(
                    Map.of("mensaje",
                            "Completa los datos y utiliza una contraseña de al menos 8 caracteres")
            );
        }

        if (usuarioRepository.existsByEmail(usuario.getEmail())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(
                    Map.of("mensaje", "El correo ya está registrado")
            );
        }

        Rol rolCliente = rolRepository.findByNombre("CLIENTE")
                .orElseGet(() -> rolRepository.save(new Rol("CLIENTE")));

        usuario.setRol(rolCliente);

        usuario.setPassword(
                passwordEncoder.encode(usuario.getPassword())
        );

        Usuario usuarioGuardado = usuarioRepository.save(usuario);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                Map.of(
                        "mensaje", "Usuario registrado correctamente",
                        "id", usuarioGuardado.getId(),
                        "nombre", usuarioGuardado.getNombre(),
                        "email", usuarioGuardado.getEmail()
                )
        );
    }

    @PostMapping("/login")
    public ResponseEntity<?> iniciarSesion(
            @RequestBody Map<String, String> datos) {

        String email = datos.get("email");
        String password = datos.get("password");

        if (email == null || password == null) {
            return ResponseEntity.badRequest().body(
                    Map.of("mensaje", "Debes ingresar correo y contraseña")
            );
        }

        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElse(null);

        if (usuario == null
                || !passwordEncoder.matches(password, usuario.getPassword())) {

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                    Map.of("mensaje", "Correo o contraseña incorrectos")
            );
        }

        String token = jwtService.generarToken(usuario);

        return ResponseEntity.ok(
                Map.of(
                        "mensaje", "Inicio de sesión correcto",
                        "token", token,
                        "nombre", usuario.getNombre(),
                        "email", usuario.getEmail(),
                        "rol", usuario.getRol().getNombre()
                )
        );
    }
}

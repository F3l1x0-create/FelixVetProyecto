
package com.FelixVet.demo;

import com.FelixVet.demo.entity.Categoria;
import com.FelixVet.demo.entity.Producto;
import com.FelixVet.demo.entity.Rol;
import com.FelixVet.demo.entity.Usuario;
import com.FelixVet.demo.repository.CategoriaRepository;
import com.FelixVet.demo.repository.ProductoRepository;
import com.FelixVet.demo.repository.RolRepository;
import com.FelixVet.demo.repository.UsuarioRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class DataInitializer implements CommandLineRunner {

    private final CategoriaRepository categoriaRepository;
    private final ProductoRepository productoRepository;
    private final RolRepository rolRepository;
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${ADMIN_NAME:}")
    private String adminName;

    @Value("${ADMIN_EMAIL:}")
    private String adminEmail;

    @Value("${ADMIN_PASSWORD:}")
    private String adminPassword;

    public DataInitializer(
            CategoriaRepository categoriaRepository,
            ProductoRepository productoRepository,
            RolRepository rolRepository,
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder) {

        this.categoriaRepository = categoriaRepository;
        this.productoRepository = productoRepository;
        this.rolRepository = rolRepository;
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {

        Rol rolAdmin = obtenerRol("ADMIN");
        obtenerRol("CLIENTE");

        Categoria perros = obtenerCategoria("Perros");
        Categoria gatos = obtenerCategoria("Gatos");
        Categoria accesorios = obtenerCategoria("Accesorios");

        crearProducto("Alimento para perros",
                "Alimento para perros", "18990", 20, perros);

        crearProducto("Alimento para gatos",
                "Alimento para gatos", "17990", 20, gatos);

        crearProducto("Juguete para perros",
                "Juguete para perros", "5990", 25, accesorios);

        crearProducto("Juguete para gatos",
                "Juguete para gatos", "4990", 25, accesorios);

        crearProducto("Cama para perros",
                "Cama para perros", "24990", 10, accesorios);

        crearProducto("Cama para gatos",
                "Cama para gatos", "19990", 10, accesorios);

        crearAdministrador(rolAdmin);

        System.out.println("Inicializacion de FelixVet completada.");
    }

    private Rol obtenerRol(String nombre) {
        return rolRepository.findByNombre(nombre)
                .orElseGet(() -> rolRepository.save(new Rol(nombre)));
    }

    private Categoria obtenerCategoria(String nombre) {
        return categoriaRepository.findAll().stream()
                .filter(c -> c.getNombre().equalsIgnoreCase(nombre))
                .findFirst()
                .orElseGet(() ->
                        categoriaRepository.save(new Categoria(nombre)));
    }

    private void crearProducto(
            String nombre,
            String descripcion,
            String precio,
            Integer stock,
            Categoria categoria) {

        boolean existe = productoRepository.findAll().stream()
                .anyMatch(p -> p.getNombre().equalsIgnoreCase(nombre));

        if (!existe) {
            Producto producto = new Producto(
                    nombre,
                    descripcion,
                    new BigDecimal(precio),
                    stock,
                    categoria
            );

            productoRepository.save(producto);
        }
    }

    private void crearAdministrador(Rol rolAdmin) {

        boolean configurado = adminName != null && !adminName.isBlank()
                && adminEmail != null && !adminEmail.isBlank()
                && adminPassword != null && !adminPassword.isBlank();

        if (!configurado) {
            System.out.println(
                    "Administrador inicial omitido: faltan variables de entorno.");
            return;
        }

        if (adminPassword.length() < 12) {
            throw new IllegalStateException(
                    "La clave del administrador debe tener al menos 12 caracteres.");
        }

        if (!usuarioRepository.existsByEmail(adminEmail)) {

            Usuario admin = new Usuario(
                    adminName,
                    adminEmail,
                    passwordEncoder.encode(adminPassword),
                    rolAdmin
            );

            usuarioRepository.save(admin);

            System.out.println("Administrador inicial creado.");
        } else {
            System.out.println("El administrador ya existe. No se modifico.");
        }
    }
}

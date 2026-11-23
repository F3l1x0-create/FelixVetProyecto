
package com.FelixVet.demo;

import com.FelixVet.demo.entity.Usuario;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

@Service
public class JwtService {

    @Value("${jwt.secret}")
    private String secretKey;

    private static final long TIEMPO_EXPIRACION = 1000 * 60 * 60;

    private SecretKey obtenerClave() {
        return Keys.hmacShaKeyFor(
                secretKey.getBytes(StandardCharsets.UTF_8)
        );
    }

    public String generarToken(Usuario usuario) {

        Map<String, Object> claims = new HashMap<>();

        claims.put("nombre", usuario.getNombre());
        claims.put("email", usuario.getEmail());

        if (usuario.getRol() != null) {
            claims.put("rol", usuario.getRol().getNombre());
        }

        return Jwts.builder()
                .claims(claims)
                .subject(usuario.getEmail())
                .issuedAt(new Date())
                .expiration(
                        new Date(System.currentTimeMillis() + TIEMPO_EXPIRACION)
                )
                .signWith(obtenerClave())
                .compact();
    }

    public String obtenerEmail(String token) {
        return obtenerClaim(token, Claims::getSubject);
    }

    public Date obtenerExpiracion(String token) {
        return obtenerClaim(token, Claims::getExpiration);
    }

    public boolean tokenValido(String token, Usuario usuario) {
        try {
            String email = obtenerEmail(token);

            return email.equals(usuario.getEmail())
                    && obtenerExpiracion(token).after(new Date());

        } catch (Exception e) {
            return false;
        }
    }

    private Claims obtenerTodosLosClaims(String token) {
        return Jwts.parser()
                .verifyWith(obtenerClave())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    private <T> T obtenerClaim(
            String token,
            Function<Claims, T> resolver) {

        Claims claims = obtenerTodosLosClaims(token);
        return resolver.apply(claims);
    }
}

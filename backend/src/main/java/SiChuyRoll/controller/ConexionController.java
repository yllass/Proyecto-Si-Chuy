
package SiChuyRoll.controller;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class ConexionController {

    private final JdbcTemplate jdbcTemplate;

    public ConexionController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping("/api/conexion")
    public Map<String, Object> probarConexion() {

        String baseDatos = jdbcTemplate.queryForObject(
            "SELECT current_database()",
            String.class
        );

        Long cantidadProductos = jdbcTemplate.queryForObject(
            "SELECT COUNT(*) FROM productos",
            Long.class
        );

        return Map.of(
            "mensaje", "Conexion exitosa con PostgreSQL",
            "baseDatos", baseDatos,
            "cantidadProductos", cantidadProductos
        );
    }
}


package SiChuyRoll.controller;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/pedidos")
public class PedidoController {

    private final JdbcTemplate jdbcTemplate;

    public PedidoController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // Datos que recibiremos del formulario
    public record PedidoRequest(
        String nombreCliente,
        String telefono,
        String direccion,
        List<DetalleRequest> productos
    ) {}

    public record DetalleRequest(
        Integer idProducto,
        Integer cantidad
    ) {}

    // Registrar un pedido
    @PostMapping
    @Transactional
    public ResponseEntity<?> registrarPedido(
            @RequestBody PedidoRequest pedido) {

        // Validar información del cliente
        if (pedido.nombreCliente() == null
                || pedido.nombreCliente().isBlank()
                || pedido.telefono() == null
                || pedido.telefono().isBlank()
                || pedido.direccion() == null
                || pedido.direccion().isBlank()
                || pedido.productos() == null
                || pedido.productos().isEmpty()) {

            return ResponseEntity.badRequest().body(
                Map.of("mensaje", "Completa los datos del pedido")
            );
        }

        // Validar cantidades e identificadores
        for (DetalleRequest detalle : pedido.productos()) {

            if (detalle.idProducto() == null
                    || detalle.idProducto() <= 0
                    || detalle.cantidad() == null
                    || detalle.cantidad() <= 0
                    || detalle.cantidad() > 50) {

                return ResponseEntity.badRequest().body(
                    Map.of("mensaje", "Verifica los productos y cantidades")
                );
            }
        }

        // Crear el pedido principal
        Integer idPedido = jdbcTemplate.queryForObject(
            """
            INSERT INTO pedidos
            (nombre_cliente, telefono, direccion, total,
             tipo_pedido, estado, id_usuario)
            VALUES (?, ?, ?, 0, 'REAL', 'PENDIENTE', NULL)
            RETURNING id_pedido
            """,
            Integer.class,
            pedido.nombreCliente().trim(),
            pedido.telefono().trim(),
            pedido.direccion().trim()
        );

        // Registrar cada producto del pedido
        for (DetalleRequest detalle : pedido.productos()) {

            Map<String, Object> producto;

            try {

                producto = jdbcTemplate.queryForMap(
                    """
                    SELECT nombre, precio, disponible
                    FROM productos
                    WHERE id_producto = ?
                    """,
                    detalle.idProducto()
                );

            } catch (org.springframework.dao.EmptyResultDataAccessException e) {

                throw new org.springframework.web.server.ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Uno de los productos no existe"
                );
            }

            Boolean disponible = (Boolean) producto.get("disponible");

            if (!Boolean.TRUE.equals(disponible)) {
                throw new org.springframework.web.server.ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Uno de los productos ya no está disponible"
                );
            }

            String nombreProducto = (String) producto.get("nombre");

            BigDecimal precio = (BigDecimal) producto.get("precio");

            jdbcTemplate.update(
                """
                INSERT INTO detalle_pedido
                (id_pedido, id_producto, nombre_producto,
                 cantidad, precio_unitario)
                VALUES (?, ?, ?, ?, ?)
                """,
                idPedido,
                detalle.idProducto(),
                nombreProducto,
                detalle.cantidad(),
                precio
            );
        }

        // Consultar el total calculado por la base de datos
        BigDecimal total = jdbcTemplate.queryForObject(
            "SELECT total FROM pedidos WHERE id_pedido = ?",
            BigDecimal.class,
            idPedido
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(
            Map.of(
                "mensaje", "Pedido registrado correctamente",
                "idPedido", idPedido,
                "total", total,
                "estado", "PENDIENTE"
            )
        );
    }
}


package SiChuyRoll.controller;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdministracionController {

    private final JdbcTemplate jdbcTemplate;

    public AdministracionController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // CONSULTAR PEDIDOS Y FILTRAR POR ESTADO
    @GetMapping("/pedidos")
    public List<Map<String, Object>> listarPedidos(
            @RequestParam(required = false) String estado) {

        String sqlPedidos = """
            SELECT id_pedido, nombre_cliente, telefono,
                   direccion, fecha_pedido, total,
                   tipo_pedido, estado
            FROM pedidos
            WHERE tipo_pedido = 'REAL'
              AND (? IS NULL OR estado = ?)
            ORDER BY fecha_pedido DESC
            """;

        List<Map<String, Object>> pedidos =
                jdbcTemplate.queryForList(sqlPedidos, estado, estado);

        List<Map<String, Object>> resultado = new ArrayList<>();

        for (Map<String, Object> pedido : pedidos) {

            Integer idPedido = (Integer) pedido.get("id_pedido");

            // CONSULTAR DETALLES DEL PEDIDO
            String sqlDetalles = """
                SELECT id_producto, nombre_producto,
                       cantidad, precio_unitario, importe
                FROM detalle_pedido
                WHERE id_pedido = ?
                ORDER BY id_detalle
                """;

            List<Map<String, Object>> detalles =
                    jdbcTemplate.queryForList(sqlDetalles, idPedido);

            Map<String, Object> pedidoCompleto =
                    new LinkedHashMap<>();

            pedidoCompleto.put("idPedido", idPedido);
            pedidoCompleto.put("nombreCliente",
                    pedido.get("nombre_cliente"));
            pedidoCompleto.put("telefono",
                    pedido.get("telefono"));
            pedidoCompleto.put("direccion",
                    pedido.get("direccion"));
            pedidoCompleto.put("fechaPedido",
                    pedido.get("fecha_pedido"));
            pedidoCompleto.put("total",
                    pedido.get("total"));
            pedidoCompleto.put("tipoPedido",
                    pedido.get("tipo_pedido"));
            pedidoCompleto.put("estado",
                    pedido.get("estado"));
            pedidoCompleto.put("productos", detalles);

            resultado.add(pedidoCompleto);
        }

        return resultado;
    }

    // ACTUALIZAR ESTADO DE UN PEDIDO
    @PutMapping("/pedidos/{id}/estado")
    public ResponseEntity<?> actualizarEstado(
            @PathVariable Integer id,
            @RequestBody Map<String, String> datos) {

        String nuevoEstado = datos.get("estado");

        List<String> estadosPermitidos = List.of(
                "PENDIENTE",
                "EN_PREPARACION",
                "EN_CAMINO",
                "ENTREGADO"
        );

        if (nuevoEstado == null ||
                !estadosPermitidos.contains(nuevoEstado)) {

            return ResponseEntity.badRequest().body(
                    Map.of("mensaje", "Estado no válido")
            );
        }

        int filas = jdbcTemplate.update(
                """
                UPDATE pedidos
                SET estado = ?
                WHERE id_pedido = ?
                  AND tipo_pedido = 'REAL'
                """,
                nuevoEstado,
                id
        );

        if (filas == 0) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(
                Map.of(
                        "mensaje", "Estado actualizado correctamente",
                        "idPedido", id,
                        "estado", nuevoEstado
                )
        );
    }

}

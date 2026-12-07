
package SiChuyRoll.controller;

import SiChuyRoll.model.Producto;
import SiChuyRoll.repository.ProductoRepository;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/productos")
public class ProductoController {

    private final ProductoRepository productoRepository;

    public ProductoController(ProductoRepository productoRepository) {
        this.productoRepository = productoRepository;
    }

    // CONSULTAR TODOS LOS PRODUCTOS
    @GetMapping
    public List<Producto> listarProductos() {
        return productoRepository.findAll();
    }

    // CONSULTAR UN PRODUCTO POR ID
    @GetMapping("/{id}")
    public ResponseEntity<?> obtenerProducto(@PathVariable Integer id) {

        return productoRepository.findById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // REGISTRAR PRODUCTO
    @PostMapping
    public ResponseEntity<?> registrarProducto(
            @RequestBody Producto producto) {

        if (producto.getNombre() == null ||
                producto.getNombre().isBlank() ||
                producto.getPrecio() == null ||
                producto.getPrecio().signum() < 0 ||
                producto.getIdCategoria() == null) {

            return ResponseEntity.badRequest().body(
                    Map.of("mensaje", "Verifica nombre, precio y categoria")
            );
        }

        producto.setIdProducto(null);

        Producto guardado = productoRepository.save(producto);

        return ResponseEntity.status(HttpStatus.CREATED).body(guardado);
    }

    // MODIFICAR PRODUCTO
    @PutMapping("/{id}")
    public ResponseEntity<?> modificarProducto(
            @PathVariable Integer id,
            @RequestBody Producto datos) {

        return productoRepository.findById(id)
                .<ResponseEntity<?>>map(producto -> {

                    producto.setNombre(datos.getNombre());
                    producto.setDescripcion(datos.getDescripcion());
                    producto.setPrecio(datos.getPrecio());
                    producto.setImagen(datos.getImagen());
                    producto.setDisponible(datos.getDisponible());
                    producto.setIdCategoria(datos.getIdCategoria());

                    Producto actualizado = productoRepository.save(producto);

                    return ResponseEntity.ok(actualizado);
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // ELIMINAR PRODUCTO
    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminarProducto(@PathVariable Integer id) {

        if (!productoRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        productoRepository.deleteById(id);

        return ResponseEntity.ok(
                Map.of("mensaje", "Producto eliminado correctamente")
        );
    }
}

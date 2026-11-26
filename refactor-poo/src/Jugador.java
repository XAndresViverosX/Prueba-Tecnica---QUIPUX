import java.util.Objects;

public class Jugador {
    private final String nombre;
    private final Posicion posicion;

    public Jugador(String nombre, Posicion posicion) {
        this.nombre = Objects.requireNonNull(nombre, "nombre");
        this.posicion = Objects.requireNonNull(posicion, "posicion");
    }

    public String getNombre() {
        return nombre;
    }

    public Posicion getPosicion() {
        return posicion;
    }
}

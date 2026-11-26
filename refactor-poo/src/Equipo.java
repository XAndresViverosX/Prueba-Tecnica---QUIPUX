import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Objects;

public class Equipo {
    private final String nombre;
    private final String estadio;
    private final int titulos;
    private final List<Jugador> titulares = new ArrayList<>();
    private final List<Jugador> suplentes = new ArrayList<>();

    public Equipo(String nombre, String estadio, int titulos) {
        if (titulos < 0) {
            throw new IllegalArgumentException("titulos no puede ser negativo");
        }
        this.nombre = Objects.requireNonNull(nombre, "nombre");
        this.estadio = Objects.requireNonNull(estadio, "estadio");
        this.titulos = titulos;
    }

    public void agregarTitular(Jugador jugador) {
        titulares.add(Objects.requireNonNull(jugador, "jugador"));
    }

    public void agregarSuplente(Jugador jugador) {
        suplentes.add(Objects.requireNonNull(jugador, "jugador"));
    }

    public int totalJugadores() {
        return titulares.size() + suplentes.size();
    }

    public String getNombre() {
        return nombre;
    }

    public String getEstadio() {
        return estadio;
    }

    public int getTitulos() {
        return titulos;
    }

    public List<Jugador> getTitulares() {
        return Collections.unmodifiableList(titulares);
    }

    public List<Jugador> getSuplentes() {
        return Collections.unmodifiableList(suplentes);
    }
}

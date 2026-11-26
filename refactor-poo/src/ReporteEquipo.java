/**
 * Arma los reportes de un equipo. Cada línea termina en el separador del
 * sistema, igual que System.out.println, para que la salida sea idéntica.
 */
public class ReporteEquipo {
    private static final String SALTO = System.lineSeparator();

    public String basico(Equipo equipo) {
        return equipo.getNombre() + " - Titulos: " + equipo.getTitulos()
                + " - Total jugadores: " + equipo.totalJugadores() + SALTO;
    }

    public String detallado(Equipo equipo) {
        StringBuilder sb = new StringBuilder();
        for (Jugador jugador : equipo.getTitulares()) {
            sb.append(linea("Titular", jugador));
        }
        for (Jugador jugador : equipo.getSuplentes()) {
            sb.append(linea("Suplente", jugador));
        }
        return sb.toString();
    }

    private String linea(String rol, Jugador jugador) {
        return rol + ": " + jugador.getNombre() + " (" + jugador.getPosicion().getEtiqueta() + ")" + SALTO;
    }
}

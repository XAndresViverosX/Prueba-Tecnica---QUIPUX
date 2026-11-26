public class Main {
    public static void main(String[] args) {
        Equipo equipo = new Equipo("Equipo A", "Estadio Central", 5);

        equipo.agregarTitular(new Jugador("Juan", Posicion.DELANTERO));
        equipo.agregarTitular(new Jugador("Pedro", Posicion.PORTERO));
        equipo.agregarTitular(new Jugador("Luis", Posicion.DEFENSA));

        equipo.agregarSuplente(new Jugador("Mario", Posicion.MEDIOCAMPO));
        equipo.agregarSuplente(new Jugador("Ana", Posicion.DELANTERO));

        ReporteEquipo reporte = new ReporteEquipo();
        System.out.print(reporte.basico(equipo));
        System.out.print(reporte.detallado(equipo));
    }
}

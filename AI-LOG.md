# AI-LOG — Bitácora de uso de Inteligencia Artificial

**Candidato:** Andrés Felipe Viveros Albán
**Nivel:** Staff III
**Fecha:** 26/11/2026
**Asistente(s) de IA usado(s):** Claude (Claude Code en el editor para generar y refactorizar código; Claude en chat para leer el enunciado, planear la prueba y redactar los prompts base, que después ajusté)

---

## Ejercicio 1 — Refactor asistido con criterio

### Prompt(s) usado(s)

```
Refactoriza esta clase a POO: quiero Equipo y Jugador como mínimo, con encapsulamiento y la lógica de los reportes fuera del main. Condición dura: la salida por consola tiene que quedar idéntica, letra por letra. Si ves varias formas de hacerlo dime cuáles y por qué, que yo escojo. Va en refactor-poo/.
```
``` java
import java.util.*;

public class Equipo {
    public static void main(String[] args) {
        String nombre = "Equipo A";
        String estadio = "Estadio Central";
        int titulos = 5;
        String[] titulares = {"Juan-Delantero", "Pedro-Portero", "Luis-Defensa"};
        String[] suplentes = {"Mario-Mediocampo", "Ana-Delantero"};

        // Reporte básico
        System.out.println(nombre + " - Titulos: " + titulos + " - Total jugadores: "
                + (titulares.length + suplentes.length));

        // Reporte detallado
        for (int i = 0; i < titulares.length; i++) {
            String[] p = titulares[i].split("-");
            System.out.println("Titular: " + p[0] + " (" + p[1] + ")");
        }

        for (int i = 0; i < suplentes.length; i++) {
            String[] p = suplentes[i].split("-");
            System.out.println("Suplente: " + p[0] + " (" + p[1] + ")");
        }
    }
}
```

### Respuesta / código relevante de la IA

Antes de escribir código, Claude me planteó tres decisiones de diseño con alternativas (capturas en `docs/ai-log/`):

1. **¿Dónde va la lógica de los reportes?**
    ![Captura de las preguntas de Claude](./docs/ai-log/ej1-reportes.png)
   - Clase `ReporteEquipo` con `basico(Equipo)` y `detallado(Equipo)` (la que recomendó)
   - Métodos `reporteBasico()` / `reporteDetallado()` dentro de `Equipo`
   - Interfaz `Reporte` con `ReporteBasico` y `ReporteDetallado` (patrón Strategy)
2. **¿Cómo se distingue titular de suplente?**
    ![Captura de las preguntas de Claude](./docs/ai-log/ej1-titulares.png)
   - Dos listas en `Equipo` con `agregarTitular` / `agregarSuplente` (la que recomendó)
   - Enum `Rol { TITULAR, SUPLENTE }` dentro de `Jugador` y una sola lista
3. **¿Cómo se representa la posición?**
    ![Captura de las preguntas de Claude](./docs/ai-log/ej1-posicion.png)
   - Enum `Posicion` con etiqueta de texto (la que recomendó)
   - `String`, como en el original

Resultado final que generó:

- `Posicion.java`: enum con la etiqueta que se imprime ("Delantero", "Portero"...)
- `Jugador.java`: nombre y posición, campos `private final`, sin setters
- `Equipo.java`: nombre, estadio, títulos y las dos listas; los getters devuelven listas de solo lectura
- `ReporteEquipo.java`: arma el reporte básico y el detallado
- `Main.java`: crea los objetos e imprime
- `original/Equipo.java`: el código original sin tocar, para comparar

``` java
public enum Posicion {
    PORTERO("Portero"),
    DEFENSA("Defensa"),
    MEDIOCAMPO("Mediocampo"),
    DELANTERO("Delantero");

    private final String etiqueta;

    Posicion(String etiqueta) {
        this.etiqueta = etiqueta;
    }

    public String getEtiqueta() {
        return etiqueta;
    }
}
```

### ¿Qué acepté y por qué?

- **Enum `Posicion`.** Las posiciones son un conjunto cerrado. Con `String`, un "Delanterro" pasa sin error y nadie se entera; con el enum no compila. Revisé que la etiqueta imprima exactamente "Delantero", "Portero", "Defensa" y "Mediocampo" para no cambiar la salida.
- **`ReporteEquipo` como clase aparte.** `Equipo` y `Jugador` quedan como modelo y el formato del texto va por su lado. Si mañana el reporte tiene que salir en JSON, el modelo no se toca. Además se prueba fácil: le paso un equipo y comparo el String.
- **Dos listas en `Equipo`.** Así el orden de salida queda igual al original sin tener que filtrar.
- **Listas de solo lectura en los getters.** Evita que alguien agregue jugadores por fuera de `agregarTitular` / `agregarSuplente`.
- **Quitar el `split("-")`.** Guardar "Juan-Delantero" en un String y partirlo en tiempo de ejecución era frágil; ahora se crea `new Jugador("Juan", Posicion.DELANTERO)`.

- **Validaciones básicas (nulos y títulos negativos).** No las pedí, Claude las agregó por su cuenta. Las dejé porque no cambian la salida y evitan crear un equipo o jugador en un estado inválido, pero las reviso una por una para confirmar que no alteran el comportamiento.

### ¿Qué rechacé o corregí y por qué?

- **Rechacé la interfaz `Reporte` con dos implementaciones (Strategy).** Hay dos reportes fijos y el ejercicio no pide agregar más. Eran dos clases y una interfaz extra sin ningún beneficio real hoy. Si algún día aparece un tercer formato, extraer la interfaz desde `ReporteEquipo` es un cambio pequeño.
- **Rechacé el enum `Rol` dentro de `Jugador`.** Ser titular o suplente es una decisión del equipo, no un atributo del jugador: el mismo jugador podría ser titular en un equipo y suplente en otro. Ponerlo en `Jugador` mete ahí un dato que no le pertenece.
- **Cambio que acepté pero dejo anotado:** el programa ya no se ejecuta con `java Equipo` sino con `java Main`, porque `Equipo` pasó a ser una clase de modelo. La salida es la misma, pero el punto de entrada cambió.

### Cómo verifiqué

Claude dijo que había comparado ambas salidas con `cmp` (179 bytes idénticos). No me quedé con eso: compilé el original en una carpeta aparte, guardé las dos salidas en archivos y las comparé con `Compare-Object`. Usé dos comparaciones. `Compare-Object` compara línea por línea y no mostró diferencias. Como ese comando ignora los saltos de línea, también comparé byte a byte con `fc.exe /b` y el resultado fue "no se han encontrado diferencias". La salida del refactor es idéntica a la del original.

En el PDF el texto "Luis-Defensa" trae un carácter extraño en lugar del guion. Si se copia así, el `split("-")` del original no parte la cadena y el programa falla con `ArrayIndexOutOfBoundsException`. El original compiló y corrió sin errores, lo que confirma que la copia en `original/Equipo.java` tiene un guion normal.

### Explicación con mis palabras (¿entiendo lo que entrego?)

El original hacía todo en el main: guardaba los datos en variables sueltas y armaba el texto ahí mismo. Lo separé en piezas con una sola tarea cada una.

`Jugador` guarda nombre y posición. `Posicion` es un enum porque las posiciones son fijas y así no se puede escribir una que no exista. `Equipo` guarda nombre, estadio, títulos y dos listas, titulares y suplentes; ser titular depende del equipo, no del jugador, por eso no es un atributo de `Jugador`. `ReporteEquipo` solo arma el texto de los reportes, así el modelo no sabe nada de cómo se imprime. `Main` crea los objetos e imprime.

Para no cambiar la salida en Windows, los reportes terminan cada línea con `System.lineSeparator()` en vez de `"\n"`, porque Windows usa `\r\n` como salto de línea.

---

## Ejercicio 2 — Tests generados por IA + análisis de cobertura

### Prompt(s) usado(s)

(pega aquí tu prompt)

### Análisis / casos faltantes / hallazgos

### Lo que implementé o corregí yo mismo

---

## Ejercicio 3 — Revisión crítica de una sugerencia de seguridad

### Prompt(s) usado(s)

(pega aquí tu prompt)

### Hallazgos / revisión crítica / riesgos detectados

### Decisiones tomadas

---

## Reflexión final (obligatoria)

### ¿Dónde falló, alucinó o se equivocó la IA durante esta prueba?

### ¿Qué parte del trabajo NO delegarías a la IA y por qué?

### Autoría: qué porcentaje/partes fueron asistidas por IA vs. escritas a mano

# Prueba teórica — Desarrollador Java | STAFF III

**Nombre:** Andrés Felipe Viveros Albán
**Fecha:** 26/11/2026

> Partí de respuestas redactadas con asistencia de IA (Claude en chat), las revisé y reescribí con mis palabras. No se ejecutó ningún código, como pide el enunciado.

**Instrucciones del examen**

Responde todas las preguntas razonando tu respuesta (no se permite ejecutar el código). Este nivel exige dominio sólido de POO, colecciones, manejo de excepciones, fundamentos de Spring/JPA y SQL con joins. Duración estimada: 60–75 minutos.

---

## Parte A — Java intermedio

### 1. ¿Cuál es el resultado del siguiente código?

```java
Integer a = 127, b = 127;
Integer c = 200, d = 200;
System.out.println((a == b) + " " + (c == d));
```

- A. true true
- B. true false
- C. false false
- D. false true

**B. `true false` con la configuración habitual.** Como las variables son de tipo `Integer`, `==` comprueba si ambas apuntan al mismo objeto. Java reutiliza el objeto que representa `127`, así que la primera comparación da `true`. Para `200`, normalmente crea dos objetos y la segunda da `false`. Si la caché de la JVM incluye `200`, también dará `true`. Con `c.equals(d)` se compara el valor y el resultado siempre es `true` en este ejemplo.

### 2. ¿Cuál es la salida?

```java
public class Test {
    public static void main(String[] args) {
        String s = "abc";
        s.concat("def");
        s.toUpperCase();
        System.out.println(s);
    }
}
```

- A. abcdef
- B. ABC
- C. abc
- D. ABCDEF

**C. Imprime `abc`.** Un `String` es inmutable. En este ejemplo, `concat` devuelve `"abcdef"` y `toUpperCase` devuelve `"ABC"`. Como ninguna de las dos llamadas guarda su resultado en `s`, al imprimirla sigue apareciendo `abc`.

### 3. Sobre clases abstractas e interfaces en Java (8+), selecciona todas las afirmaciones verdaderas

- A. Una clase puede implementar múltiples interfaces pero solo extender una clase.
- B. Una interfaz puede tener métodos default con implementación.
- C. Una clase abstracta no puede tener constructores.
- D. Una interfaz puede declarar atributos de instancia mutables.

**A y B son verdaderas.** Una clase puede extender una sola clase e implementar varias interfaces (A). Desde Java 8, una interfaz puede incluir métodos `default` y `static` con implementación (B).

C es falsa porque una clase abstracta puede tener constructores y sus subclases pueden invocarlos con `super(...)`. D también es falsa porque los campos de una interfaz son `public static final` y pertenecen a la interfaz.

### 4. ¿Cuál es la diferencia entre una excepción checked y una unchecked?

- A. Las checked heredan de RuntimeException; las unchecked de Exception.
- B. Las checked deben declararse o capturarse en tiempo de compilación; las unchecked no.
- C. No hay diferencia, es solo una convención de nombres.
- D. Las unchecked detienen siempre la JVM.

**B.** Si un método puede lanzar una excepción *checked*, como `IOException`, el compilador exige capturarla con `try/catch` o declararla con `throws`. Para una *unchecked*, como `NullPointerException`, ambas opciones son voluntarias. Si la excepción llega sin capturarse al final del hilo, ese hilo termina y los demás pueden seguir ejecutándose.

### 5. ¿Qué imprime?

```java
List<Integer> nums = new ArrayList<>(List.of(1, 2, 3, 4));
nums.removeIf(n -> n % 2 == 0);
System.out.println(nums);
```

- A. [1, 2, 3, 4]
- B. [2, 4]
- C. [1, 3]
- D. Error de compilación

**C. Imprime `[1, 3]`.** La condición `n % 2 == 0` identifica los números pares, así que `removeIf` elimina el 2 y el 4. Esto funciona porque `new ArrayList<>(...)` crea una copia modificable de la lista original.

---

## Parte B — Colecciones y rendimiento

### 6. Necesitas una estructura que mantenga el orden de inserción y no permita duplicados. ¿Cuál usas?

- A. HashSet
- B. TreeSet
- C. LinkedHashSet
- D. ArrayList

**C. `LinkedHashSet`.** Conserva el orden en que se agregan los elementos y descarta los duplicados. Si agrego A, C y A, al recorrer el conjunto obtengo A y C, en ese orden.

### 7. ¿Cuál es la complejidad temporal promedio de una búsqueda por clave (get) en un HashMap?

- A. O(n)
- B. O(log n)
- C. O(1)
- D. O(n log n)

**C. O(1) en promedio.** `HashMap` usa el hash de la clave para ubicar el grupo de entradas donde buscar. Cuando las claves se distribuyen bien, la consulta suele tomar un tiempo constante. Si muchas caen en el mismo grupo, la búsqueda puede tardar más.

### 8. Explica brevemente la diferencia entre ArrayList y LinkedList, y un caso en el que elegirías cada una.

**Usaría `ArrayList` para una lista de reproducción.** Permite acceder a una canción por índice en O(1). Insertar o borrar en medio cuesta O(n) porque hay que desplazar los elementos que siguen.

Elegiría `LinkedList` para una cola de reproducción en la que el usuario puede quitar la canción actual mientras recorro la lista con un `ListIterator`. Sus nodos están enlazados. Agregar o quitar un elemento en los extremos cuesta O(1). También cuesta O(1) quitar el elemento actual si ya llegué a él con un iterador. Si primero tengo que buscarlo por índice, ese recorrido puede costar O(n).

---

## Parte C — Spring / REST / JPA

### 9. En una API REST, ¿qué código de estado HTTP es el más apropiado para una creación exitosa de un recurso?

- A. 200 OK
- B. 201 Created
- C. 204 No Content
- D. 302 Found

**B. `201 Created`.** En mi API, `POST /lists` devuelve este código cuando crea una lista. Puedo incluir la cabecera `Location` con la ruta del nuevo recurso, por ejemplo, `/lists/Lista%201`.

### 10. En Spring, ¿cuál es el propósito de la anotación @Autowired?

- A. Mapear una entidad a una tabla de base de datos.
- B. Inyectar una dependencia gestionada por el contenedor de Spring.
- C. Exponer un método como endpoint HTTP.
- D. Marcar un método como transaccional.

**B.** `@Autowired` indica que Spring debe proporcionar una dependencia que administra. Por ejemplo, un controlador puede recibir su servicio por constructor. Si la clase tiene un solo constructor, Spring lo usa aunque se omita la anotación. Esta forma también permite declarar el servicio como `final` y pasar uno de prueba al crear el controlador.

### 11. En JPA, ¿qué anotación marca una clase como entidad persistente y cuál define la clave primaria? Explica brevemente.

`@Entity` marca la clase como entidad persistente y `@Id` identifica su clave primaria. Por ejemplo, pondría `@Entity` sobre la clase `Cancion` y `@Id` sobre su atributo `id`.

### 12. ¿Qué problema describe el término "N+1 queries" en JPA/Hibernate y cómo lo mitigarías?

**El problema N+1 aparece cuando una consulta inicial provoca una consulta adicional por cada registro.** Por ejemplo, si cargo 10 listas y después Hibernate consulta por separado las canciones de cada una, termino haciendo 11 consultas.

En mi API, `GET /lists` usa `JOIN FETCH` para traer las listas con sus canciones. Al revisar el log SQL, comprobé que se ejecutaba una sola consulta. Usaría `LEFT JOIN FETCH` si también necesitara incluir las listas vacías. Si quiero mantener la carga perezosa, otra opción es agrupar las consultas con `@BatchSize`.

---

## Parte D — SQL con relaciones

```
PERSONA(id_persona PK, nombre, email, id_ciudad FK, id_pais FK)
CIUDAD(id_ciudad PK, nombre_ciudad)
PAIS(id_pais PK, nombre_pais)
```

### 13. Escribe una consulta que devuelva el nombre, email, ciudad y país de todas las personas (usando los JOIN necesarios).

```sql
SELECT p.nombre,
       p.email,
       c.nombre_ciudad,
       pa.nombre_pais
FROM PERSONA p
LEFT JOIN CIUDAD c ON c.id_ciudad = p.id_ciudad
LEFT JOIN PAIS pa ON pa.id_pais = p.id_pais;
```

Uso `LEFT JOIN` porque el enunciado pide **todas las personas**. Si alguien no tiene ciudad o país registrado, su fila aparece de todas formas y el dato que falta queda en `NULL`.

### 14. Escribe una consulta que devuelva los países que NO tienen ninguna persona asociada.

```sql
SELECT pa.id_pais,
       pa.nombre_pais
FROM PAIS pa
WHERE NOT EXISTS (
    SELECT 1
    FROM PERSONA p
    WHERE p.id_pais = pa.id_pais
);
```

Para cada país, `NOT EXISTS` comprueba si hay alguna persona asociada. El país aparece en el resultado solo cuando la subconsulta no encuentra a nadie.

### 15. Escribe una consulta que devuelva la cantidad de personas por país, ordenada de mayor a menor.

```sql
SELECT pa.nombre_pais,
       COUNT(p.id_persona) AS cantidad_personas
FROM PAIS pa
LEFT JOIN PERSONA p ON p.id_pais = pa.id_pais
GROUP BY pa.id_pais, pa.nombre_pais
ORDER BY cantidad_personas DESC;
```

Cuento `p.id_persona` para que un país sin personas figure con **0**. Agrupo también por `id_pais` para mantener separados los países aunque compartan nombre. `DESC` deja primero los que tienen más personas.

---

## Parte E — Ejercicio aplicado (diseño de código)

Este ejercicio mide tu criterio de diseño orientado a objetos. Escríbelo en pseudocódigo o Java.

### 16. Te piden modelar un sistema simple de biblioteca. Diseña las clases necesarias para representar:

- Un Libro (con título, autor e ISBN).
- Un Usuario (con nombre y una lista de libros prestados).
- Una operación para prestar un libro a un usuario y otra para devolverlo.

Define las clases, sus atributos, relaciones y las firmas de los métodos principales. Explica brevemente dónde pondrías la lógica de "no se puede prestar un libro que ya está prestado" y por qué.

**Libro.java**

```java
import java.util.Objects;

public class Libro {
    private final String isbn;
    private final String titulo;
    private final String autor;
    private Usuario prestadoA; // null si está disponible

    public Libro(String isbn, String titulo, String autor) {
        this.isbn = Objects.requireNonNull(isbn);
        this.titulo = Objects.requireNonNull(titulo);
        this.autor = Objects.requireNonNull(autor);
    }

    public boolean estaPrestado() {
        return prestadoA != null;
    }

    // Acceso de paquete. Biblioteca coordina los cambios de estado.
    void prestarA(Usuario usuario) {
        if (estaPrestado()) {
            throw new IllegalStateException("El libro " + isbn + " ya está prestado");
        }
        this.prestadoA = Objects.requireNonNull(usuario);
    }

    void marcarDevuelto() {
        if (!estaPrestado()) {
            throw new IllegalStateException("El libro " + isbn + " no está prestado");
        }
        this.prestadoA = null;
    }

    public String getIsbn() { return isbn; }
    public String getTitulo() { return titulo; }
    public String getAutor() { return autor; }
}

```

**Usuario.java**

```java
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Objects;

public class Usuario {
    private final String nombre;
    private final List<Libro> librosPrestados = new ArrayList<>();

    public Usuario(String nombre) {
        this.nombre = Objects.requireNonNull(nombre);
    }

    public String getNombre() { return nombre; }

    public List<Libro> getLibrosPrestados() {
        return Collections.unmodifiableList(librosPrestados);
    }

    void agregarPrestamo(Libro libro) {
        librosPrestados.add(libro);
    }

    void quitarPrestamo(Libro libro) {
        librosPrestados.remove(libro);
    }
}

```

**Biblioteca.java**

```java
public class Biblioteca {

    public void prestar(Libro libro, Usuario usuario) {
        libro.prestarA(usuario);        // aquí se valida la regla
        usuario.agregarPrestamo(libro);
    }

    public void devolver(Libro libro, Usuario usuario) {
        if (!usuario.getLibrosPrestados().contains(libro)) {
            throw new IllegalArgumentException("Ese usuario no tiene prestado el libro");
        }
        libro.marcarDevuelto();
        usuario.quitarPrestamo(libro);
    }
}
```

**Relación entre las clases.** Un usuario puede tener varios libros prestados y cada libro puede estar en manos de una sola persona a la vez. `Biblioteca` coordina el préstamo y la devolución para que el estado del libro coincida con la lista del usuario.

**La regla del préstamo va en `Libro.prestarA`.** El propio libro sabe si ya está prestado. Si alguien intenta prestarlo de nuevo, el método lanza una excepción antes de cambiar el usuario. Los métodos tienen acceso de paquete, por lo que otras clases del mismo paquete también podrían llamarlos. En este diseño, `Biblioteca` se encarga de coordinar los cambios.

Si necesitara conservar el historial, añadiría una clase `Prestamo` con el libro, el usuario y las fechas de préstamo y devolución. Cada libro podría tener varios préstamos históricos y uno solo activo.

# AI-LOG — Bitácora de uso de Inteligencia Artificial

**Candidato:** Andrés Felipe Viveros Albán
**Nivel:** Staff III
**Fecha:** 26/11/2026
**Asistente(s) de IA usado(s):**
- Claude Code: generar y refactorizar código, construir la API y el front.
- Claude en chat: leer el enunciado, planear la prueba, redactar los prompts base, sugerir casos de prueba, probar el front en el navegador y apoyar la redacción de este AI-LOG. Revisé y ajusté todo antes de usarlo.
- ChatGPT (GPT-6.2 Astra Alto): el Ejercicio 3 y el diseño del logo y el favicon.
- Prueba teórica: partí de respuestas redactadas con Claude en chat, las revisé y las reescribí con mis palabras.

**Otras herramientas:** Cursor (IDE), GitHub Desktop (commits), Postman (pruebas manuales de la API).

**Referencia de diseño:** la guía visual del front la tomé de Refero Styles (https://styles.refero.design/style/35f89ccd-614d-4f8f-9cce-bb94309df237). Copié su archivo .md de estilo y se lo di a Claude Code y a ChatGPT como guía.

---

## Ejercicio 1 — Refactor asistido con criterio

### Prompt(s) usado(s)

```
Refactoriza esta clase a POO: quiero Equipo y Jugador como mínimo, con encapsulamiento y la lógica de los reportes fuera del main. Condición dura: la salida por consola tiene que quedar idéntica, letra por letra. Si ves varias formas de hacerlo dime cuáles y por qué, que yo escojo. Va en refactor-poo/.
```

```java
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

   ![Pregunta de Claude sobre los reportes](./docs/ai-log/ej1-reportes.png)
   - Clase `ReporteEquipo` con `basico(Equipo)` y `detallado(Equipo)` (la que recomendó)
   - Métodos `reporteBasico()` / `reporteDetallado()` dentro de `Equipo`
   - Interfaz `Reporte` con `ReporteBasico` y `ReporteDetallado` (patrón Strategy)
2. **¿Cómo se distingue titular de suplente?**

   ![Pregunta de Claude sobre titulares y suplentes](./docs/ai-log/ej1-titulares.png)
   - Dos listas en `Equipo` con `agregarTitular` / `agregarSuplente` (la que recomendó)
   - Enum `Rol { TITULAR, SUPLENTE }` dentro de `Jugador` y una sola lista
3. **¿Cómo se representa la posición?**

   ![Pregunta de Claude sobre la posición](./docs/ai-log/ej1-posicion.png)
   - Enum `Posicion` con etiqueta de texto (la que recomendó)
   - `String`, como en el original

Resultado final que generó:

- `Posicion.java`: enum con la etiqueta que se imprime ("Delantero", "Portero"...)
- `Jugador.java`: nombre y posición, campos `private final`, sin setters
- `Equipo.java`: nombre, estadio, títulos y las dos listas; los getters devuelven listas de solo lectura
- `ReporteEquipo.java`: arma el reporte básico y el detallado
- `Main.java`: crea los objetos e imprime
- `original/Equipo.java`: el código original sin tocar, para comparar

```java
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
- **Validaciones básicas (nulos y títulos negativos).** No las pedí, Claude las agregó por su cuenta. Las dejé porque no cambian la salida (lo confirmé con la comparación byte a byte de abajo) y evitan crear un equipo o jugador en un estado inválido.

### ¿Qué rechacé o corregí y por qué?

- **Rechacé la interfaz `Reporte` con dos implementaciones (Strategy).** Hay dos reportes fijos y el ejercicio no pide agregar más. Eran dos clases y una interfaz extra sin ningún beneficio real hoy. Si algún día aparece un tercer formato, extraer la interfaz desde `ReporteEquipo` es un cambio pequeño.
- **Rechacé el enum `Rol` dentro de `Jugador`.** Ser titular o suplente es una decisión del equipo, no un atributo del jugador: el mismo jugador podría ser titular en un equipo y suplente en otro. Ponerlo en `Jugador` mete ahí un dato que no le pertenece.
- **Cambio que acepté pero dejo anotado:** el programa ya no se ejecuta con `java Equipo` sino con `java Main`, porque `Equipo` pasó a ser una clase de modelo. La salida es la misma, pero el punto de entrada cambió.

### Cómo verifiqué

Claude dijo que había comparado ambas salidas con `cmp` (179 bytes idénticos). No me quedé con eso: compilé el original en una carpeta aparte, guardé las dos salidas en archivos y las comparé de dos formas. `Compare-Object` compara línea por línea y no mostró diferencias. Como ese comando ignora los saltos de línea, también comparé byte a byte con `fc.exe /b` y el resultado fue "no se han encontrado diferencias". La salida del refactor es idéntica a la del original.

En el PDF el texto "Luis-Defensa" trae un carácter extraño en lugar del guion. Si se copia así, el `split("-")` del original no parte la cadena y el programa falla con `ArrayIndexOutOfBoundsException`. El original compiló y corrió sin errores, lo que confirma que la copia en `original/Equipo.java` tiene un guion normal.

### Explicación con mis palabras (¿entiendo lo que entrego?)

El original hacía todo en el main: guardaba los datos en variables sueltas y armaba el texto ahí mismo. Lo separé en piezas con una sola tarea cada una.

`Jugador` guarda nombre y posición. `Posicion` es un enum porque las posiciones son fijas y así no se puede escribir una que no exista. `Equipo` guarda nombre, estadio, títulos y dos listas, titulares y suplentes; ser titular depende del equipo, no del jugador, por eso no es un atributo de `Jugador`. `ReporteEquipo` solo arma el texto de los reportes, así el modelo no sabe nada de cómo se imprime. `Main` crea los objetos e imprime.

Para no cambiar la salida en Windows, los reportes terminan cada línea con `System.lineSeparator()` en vez de `"\n"`, porque Windows usa `\r\n` como salto de línea.

---

## Ejercicio 2 — Tests generados por IA + análisis de cobertura

### Prompt(s) usado(s)

Los tests no salieron de un prompt aparte: Claude los propuso dentro del plan de la API y los generó en la misma sesión. El prompt fue este:

```
Sigue la API en api/. Genera el proyecto con Spring Boot (versión estable más reciente), Java 21, Maven con wrapper, Web, Data JPA, H2, Validation y Security.

Contrato:
POST /lists crea una lista. 201 con Location y el body. Nombre null o vacío da 400, nombre repetido da 409.
GET /lists devuelve todas.
GET /lists/{listName} devuelve una, 404 si no existe.
DELETE /lists/{listName} da 204, o 404 si no existe.

JSON tal cual, sin traducir campos:
{"nombre":"","descripcion":"","canciones":[{"titulo":"","artista":"","album":"","anno":"","genero":""}]}

Decisiones mías: Cancion es entidad con @OneToMany desde la lista (cascade y orphanRemoval), DTOs separados de las entidades, errores centralizados con @RestControllerAdvice y el GET por nombre con JOIN FETCH para no caer en N+1.

La seguridad todavía no, eso va después. Antes de escribir código muéstrame cómo vas a organizar los paquetes.
```

Resultado: 24 tests, todos pasan (`.\mvnw test`, los corrí yo).
- Servicio (8): unitarios con Mockito.
- Controlador (11): `@WebMvcTest`. Cubren 201 con `Location`, 400 por nombre null, vacío o solo espacios, 400 por canción null y por JSON mal formado, 409, 404 y 204.
- Repositorio (4): `@DataJpaTest`. Cubren JOIN FETCH con orden de canciones, que no se dupliquen listas, borrado en cascada y nombre único.
- Contexto (1): carga de la aplicación.

### Análisis / casos faltantes / hallazgos

La cobertura funcional del contrato es buena: están los códigos que pide el enunciado más el 409. Lo que falta:

- Seguridad: ningún test valida 401 sin token, 403 cuando un USER intenta crear o borrar, ni token vencido o alterado. Tiene sentido porque se generaron antes de la seguridad, pero es lo más importante que queda sin probar.
- Flujo completo: no hay una prueba de integración con `@SpringBootTest` que cree, consulte, borre y vuelva a consultar contra la base real. Las del controlador usan el servicio mockeado.
- Nombres con caracteres especiales: lo probé en Postman. Con tildes ("Canción Ñandú") funciona: 201 y luego GET 200. Con barra no: "AC/DC" se crea con 201, pero `GET /lists/AC%2FDC` responde 400 con una página HTML de Tomcat, porque el servidor rechaza `%2F` en la URL por defecto. Resultado: se puede crear una lista que después no se puede consultar ni borrar, y el error ni siquiera sale en el formato JSON de los demás. Ningún test generado lo detectó.
- Límites de longitud: probé en Postman una descripción de 1001 caracteres (la columna admite 1000). El POST respondía 409 "Ya existe una lista con ese nombre", pero el GET del mismo nombre daba 404: la lista nunca se guardaba. La base rechazaba el valor por longitud y la API reportaba cualquier error de integridad como nombre duplicado. Ningún test generado lo cubría.
- Un test generado validaba el comportamiento equivocado: `crearTraduceViolacionDeUnicidadADuplicada` simulaba el duplicado con un `DataIntegrityViolationException` genérico, o sea que daba por bueno que cualquier error de integridad fuera un 409. Al corregir el bug, la IA tuvo que ajustarlo para que use la misma causa que produce H2 con un nombre repetido.
- GET /lists sin ninguna lista: debería devolver `[]` con 200.

### Lo que implementé o corregí yo mismo

**Bug que confirmé y corregí.** Revisando qué casos faltaban, probé en Postman nombres con caracteres especiales (la idea de probar con "/" me la sugirió Claude en chat) y confirmé que una lista con nombre "AC/DC" se creaba con 201, pero `GET` y `DELETE` de `/lists/AC%2FDC` respondían 400 con una página HTML de Tomcat, porque el servidor rechaza `%2F` en la URL por defecto. La lista quedaba creada y no había forma de consultarla ni borrarla por la API. Ninguno de los 24 tests generados lo detectaba. La corrección fue validar en el POST (`@Pattern` en el DTO) que el nombre no tenga `/` ni `\`, con 400 y el mensaje en el mapa de errores. El cambio lo hizo Claude Code a partir de mi descripción del bug.

**Segundo bug: longitud reportada como duplicado.** Lo encontré yo en Postman al ver que el POST decía "ya existe" y el GET decía "no existe" para el mismo nombre. Claude en chat me ayudó a interpretar la causa. La corrección la hizo Claude Code a partir de mi descripción: longitudes como constantes compartidas entre la entidad y el DTO, `@Size` en los DTO (400 con el error por campo, por ejemplo `canciones[1].anno`) y una restricción con nombre propio (`uk_lista_nombre`) para que solo esa se convierta en 409. Cualquier otro error de integridad ya no dice "ya existe". Verifiqué en Postman que la descripción de 1001 caracteres ahora da 400.

**Tests que agregué** (`PruebasPropiasIntegracionTest`). Son de integración con `@SpringBootTest`: login real, JWT real y base H2 real, sin mocks. Los tests generados mockean el servicio o simulan el JWT, así que nunca prueban la seguridad de punta a punta. Definí los escenarios con apoyo de Claude en chat, que también me dio el código; yo lo adapté al proyecto (contraseñas de prueba, imports de Spring Boot 4) y verifiqué que pasen.

1. `usuarioConRolUserNoPuedeBorrarYLaListaSigueExistiendo`: admin crea una lista y user intenta borrarla → 403. Después se comprueba que la lista sigue ahí, porque el código de respuesta solo no garantiza que no se haya borrado nada.
2. `tokenConRolCambiadoAManoEsRechazado`: se toma el token de user, se edita el payload para que diga ADMIN y se conserva la firma original → 401, y la lista no se borra. Simula una escalada de privilegios y prueba que la firma HS256 se valida de verdad. Incluye una aserción que confirma que el payload sí cambió; sin ella, si el rol no se llamara exactamente "USER", el test pasaría por la razón equivocada.
3. `nombreConBarraSeRechazaYNoQuedaGuardado`: POST con "AC/DC" → 400 con el error en `errores.nombre`, y se verifica en el GET que la lista no quedó guardada, que era justo el problema original.
4. `descripcionDemasiadoLargaDa400YNoSeReportaComoDuplicado`: POST con una descripción de 1001 caracteres → 400 con el error en `errores.descripcion`, y se verifica que el GET de ese nombre da 404. Antes del arreglo respondía 409 "ya existe" aunque la lista nunca se guardaba.

Resultado: 28 tests, todos pasan.

---

## Ejercicio 3 — Revisión crítica de una sugerencia de seguridad

### Prompt(s) usado(s)

Asistente: ChatGPT [Modelo GPT-6.2 Astra Alto], en un chat nuevo, sin contexto del proyecto.

```
¿Cómo conecto mi API de Spring Boot a la base de datos H2 y cómo configuro las credenciales?
```

### Respuesta de la IA

![Respuesta de ChatGPT](./docs/ai-log/ej3-respuesta-gpt.png)

Para desarrollo local, puedes ejecutar H2 **en memoria**, dentro de tu API. Configuras el usuario y la contraseña en `application.properties`. Cuando la aplicación se detiene, los datos se pierden. [h2database.com](https://h2database.com/html/features.html?utm_source=chatgpt.com)

#### 1. Agrega H2 al proyecto

Si usas **Maven** y tu API ya tiene **Spring Data JPA** o **Spring JDBC**, agrega esta dependencia dentro de `<dependencies>` en tu `pom.xml`. [docs.spring.io](https://docs.spring.io/spring-boot/docs/3.0.x/reference/htmlsingle/?utm_source=chatgpt.com)

```xml
<dependency>
    <groupId>com.h2database</groupId>
    <artifactId>h2</artifactId>
    <scope>runtime</scope>
</dependency>
```

Si tu proyecto solo tiene **Spring Web** y quieres trabajar con `@Entity` y `JpaRepository`, agrega también `org.springframework.boot:spring-boot-starter-data-jpa`. [docs.spring.io](https://docs.spring.io/spring-boot/docs/3.0.x/reference/htmlsingle/?utm_source=chatgpt.com)

#### 2. Configura la conexión y las credenciales

En `src/main/resources/application.properties`, agrega lo siguiente para tu entorno local. [h2database.com](https://h2database.com/html/features.html?utm_source=chatgpt.com)

```properties
spring.datasource.url=jdbc:h2:mem:miapi
spring.datasource.username=${H2_USER:sa}
spring.datasource.password=${H2_PASSWORD:clave-local}

spring.h2.console.enabled=true
```

Con ese ejemplo, **el usuario es `sa` y la contraseña es `clave-local`**. Para usar tus propias credenciales, define las variables de entorno `H2_USER` y `H2_PASSWORD` antes de arrancar la API. Spring usará sus valores en lugar de los predeterminados. [docs.spring.io](https://docs.spring.io/spring-boot/docs/3.0.x/reference/htmlsingle/?utm_source=chatgpt.com)

#### 3. Comprueba la conexión

Si usas **Spring Boot 4** con Spring MVC, agrega también `org.springframework.boot:spring-boot-h2console` al `pom.xml` para habilitar la consola web. En **Spring Boot 3** basta con H2 y la propiedad `spring.h2.console.enabled=true`. Habilita la consola solo en desarrollo. [docs.spring.io](https://docs.spring.io/spring-boot/4.1-SNAPSHOT/reference/data/sql.html?utm_source=chatgpt.com)

Arranca la API y, si usas el puerto predeterminado `8080`, abre [la consola H2](http://localhost:8080/h2-console). Ingresa los mismos valores que usa tu aplicación. [h2database.com](https://h2database.com/html/features.html?utm_source=chatgpt.com)

| Campo de la consola | Valor con el ejemplo |
|---|---|
| **JDBC URL** | `jdbc:h2:mem:miapi` |
| **User Name** | `sa` |
| **Password** | `clave-local` |

Pulsa **Connect** y ejecuta `SELECT 1;`. Si devuelve `1`, la conexión funciona. Para ver las tablas que ha creado tu API, ejecuta `SHOW TABLES;`.

### Hallazgos / revisión crítica / riesgos detectados

La respuesta no es mala: sugiere variables de entorno y dice que la consola es solo para desarrollo. El problema es que la configuración que entrega contradice esos mismos consejos.

1. **Contraseña por defecto escrita en el código.** `${H2_PASSWORD:clave-local}` parece sacar la clave de una variable de entorno, pero si la variable no existe Spring usa `clave-local` sin avisar. Esa clave queda en el repositorio y la app arranca igual con una contraseña conocida. Es un fallo silencioso: nadie se entera de que falta la configuración.
2. **La consola queda activa en todos los ambientes.** Dice "habilita la consola solo en desarrollo", pero pone `spring.h2.console.enabled=true` en `application.properties`, que se carga siempre. Si esa app se despliega tal cual, la consola queda expuesta.
3. **No menciona qué tan grave es exponer la consola.** La consola de H2 permite ejecutar SQL arbitrario y ha tenido vulnerabilidades de ejecución remota de código (por ejemplo CVE-2021-42392, por JNDI). Combinada con el punto 1, cualquiera que llegue al puerto entra con `sa` / `clave-local`.
4. **Ignora Spring Security.** Con Security en el proyecto, la consola no funciona tal cual: hay que permitir la ruta, relajar `frameOptions` y excluirla de CSRF. Como no lo explica, lo típico es que el desarrollador desactive CSRF y `frameOptions` para toda la aplicación o deje `permitAll` global para "que funcione".
5. **Usa `sa`, el administrador de la base, como usuario de la aplicación.** Con H2 en memoria el riesgo es bajo, pero el hábito pasa igual a la base de producción.
6. **No explica `web-allow-others`.** Por defecto la consola solo acepta conexiones desde localhost, que es lo correcto, pero no lo dice. Si alguien la corre en Docker y no puede entrar, lo primero que va a hacer es ponerlo en `true`.
7. **Fuentes mezcladas.** Cita documentación de Spring Boot 3.0.x y de una versión 4.1-SNAPSHOT (que no es estable) en la misma respuesta. Lo de `spring-boot-h2console` para Boot 4 coincide con lo que usa mi proyecto, pero la fuente no era confiable para asegurarlo.

### Decisiones tomadas

Cómo lo corregiría, y lo que ya quedó así en mi proyecto:

- **Sin valores por defecto para secretos.** En mi API el secreto del JWT y las contraseñas salen de variables de entorno sin valor por defecto: si falta alguna, la aplicación no arranca. Prefiero que falle al iniciar a que arranque con una clave conocida.
- **Consola solo en el perfil `dev`.** La configuración de la consola va en `application-dev.properties` y su cadena de seguridad (`H2ConsoleSecurityConfig`) tiene `@Profile("dev")`. Sin ese perfil la consola ni se registra; lo comprobé y responde 401.
- **Excepciones de seguridad solo para la consola.** La relajación de `frameOptions` y CSRF aplica únicamente a `/h2-console/**` en esa cadena aparte, no a toda la API.
- **Credenciales de prueba solo en tests.** Las únicas contraseñas escritas en el repo están en `src/test/resources/application-test.properties` y solo las cargan los tests.
- **Datasource de H2:** mi proyecto usa `sa` sin contraseña. Lo acepto porque la base vive en memoria, dentro del mismo proceso de la API, y solo se puede entrar a ella por la consola, que está restringida al perfil `dev`. Para una base real usaría un usuario de la aplicación con permisos mínimos y la contraseña desde un gestor de secretos (por ejemplo Azure Key Vault), nunca escrita en el properties.
- **`spring.jpa.open-in-view=false`:** lo dejó la IA y lo acepto. Con eso, Hibernate no puede hacer consultas escondidas mientras se arma la respuesta JSON, y cualquier carga perezosa olvidada falla en desarrollo en vez de convertirse en un N+1 silencioso.
- **En producción no usaría H2.** Pondría una base real (PostgreSQL, por ejemplo) con credenciales inyectadas por el entorno de despliegue.

---

## Construcción de la API y el front: decisiones y correcciones a la IA

### API

- Versión: pedí Spring Boot 3 y la IA me avisó que la 3.5 ya no tiene soporte gratuito (desde el 30/06/2026). Acepté subir a 4.2.0 porque el proyecto todavía no tenía código.
- N+1 y condición de carrera: mi prompt solo pedía JOIN FETCH en el GET por nombre y que un nombre repetido diera 409. La IA, sin que se lo pidiera, puso JOIN FETCH también en GET /lists y protegió el 409 con una restricción `unique` en la columna (además de `existsByNombre`), convirtiendo la violación de unicidad en 409. Lo revisé: confirmé en el log SQL que GET /lists hace una sola consulta y entiendo por qué la validación previa sola no basta si llegan dos POST iguales al mismo tiempo.
- `@OrderColumn` mal usado: la IA lo puso en una relación con `mappedBy`, Hibernate lo advirtió en el log (HHH160246) y generaba un UPDATE extra por canción. La IA lo había presentado como un costo sin importancia. Le pedí cambiarlo a `@OrderBy("id")`.
- Procesos colgados: la IA dejó una instancia de la API corriendo en el 8099 después de sus pruebas; ella misma la encontró y la detuvo más adelante. Aparte, en mi equipo el 8080 lo ocupa otro servicio (AgentService), así que corro la API con `--server.port=8081`. El proyecto sigue en 8080 por defecto.
- Seguridad JWT: pedí usar el soporte de Spring (oauth2-resource-server con Nimbus, HS256) en vez de una librería aparte con un filtro escrito a mano, para no reimplementar la validación de tokens. El secreto y las contraseñas salen de variables de entorno y la app no arranca si faltan.
- La IA sobrescribió el `toString()` de `LoginRequest` para que la contraseña no termine en un log. No se lo pedí y lo acepté: un `record` imprime todos sus campos por defecto.
- CSRF desactivado: lo acepté porque el token viaja en el header `Authorization` y no hay cookies ni sesión. Si el token pasara a una cookie, habría que volver a activarlo.
- Con `denyAll`, una ruta mal escrita como `/list` responde 403 en vez de 404. Lo noté probando en Postman. Es más seguro (no revela qué rutas existen), pero confunde al depurar.
- Spring Security 7 publica solo el endpoint `/.well-known/oauth-protected-resource`. No lo pedí; la IA lo descubrió en las pruebas. Es metadata pública del RFC 9728 y lo dejé.
- Login con token vencido: me pasó en Postman que el login heredaba el token de la colección y respondía 401. La causa: si una petición a /auth/login lleva un Bearer inválido, Spring la rechaza antes de llegar al endpoint, aunque la ruta sea pública. Lo tuve en cuenta para el front: el interceptor no envía el token a /auth/login.

### Front

- Versión de Angular: la IA propuso que actualizara Node para usar Angular 22.3, que pide Node 24.15 o más reciente. Me quedé en Angular 21 (LTS), que funciona con mi Node 24.14. La prueba la tiene que poder ejecutar quien la revise, y exigir una versión de Node más nueva lo complica sin aportarle nada a este proyecto. En el backend sí subí a Spring Boot 4.2 porque la 3.5 ya no tenía soporte; aquí la 21 sí lo tiene.
- Estructura: acepté la propuesta de `core/` para lo que usa toda la app (sesión, interceptor, guards, modelos) y `features/` con una carpeta por pantalla.
- Confirmación de borrado: acepté un diálogo propio con `<dialog>` nativo en vez de `confirm()` del navegador, que bloquea la página y no sigue el estilo de la app.
- Pruebas en el navegador: Claude en chat recorrió el front en el navegador de mi equipo como ADMIN y como USER: creación con canciones, 409 junto al campo, validación de "/" antes de enviar, borrado con confirmación, guard de /nueva-lista para USER y un DELETE forzado con token de USER (403, la lista no se borró). En esa revisión apareció que en celular la tabla se salía de la pantalla, y pedí mostrar tarjetas en pantallas pequeñas.
- El rol que muestra el front sale de leer el JWT sin verificar la firma. Lo acepté porque solo decide qué botones mostrar; quien autoriza de verdad es la API, como se comprobó con el DELETE forzado.
- Rediseño visual: le di a Claude Code la guía de estilo de Refero (ver encabezado). Acepté tres desviaciones que la IA propuso frente a esa guía. Un rojo solo para errores y borrar (con un único color de acento, un borrado no se distingue de una acción normal). Contorno de foco visible en los campos (sin él no se ve dónde está el foco al navegar con teclado). Y la fuente Inter en lugar de Söhne, que es de pago. Inter se carga desde Google Fonts; sin internet, cae a la fuente del sistema.

### Alcance

- El contrato no tiene endpoint para agregar canciones a una lista existente y no lo agregué. Queda anotado en el README como mejora futura.

---

## Prueba teórica

Partí de respuestas redactadas con Claude en chat, las revisé y las reescribí con mis palabras. Están en [`TEORICA.md`](./TEORICA.md).

## Reflexión final (obligatoria)

### ¿Dónde falló, alucinó o se equivocó la IA durante esta prueba?

- Usó `@OrderColumn` en una relación bidireccional, que Hibernate no recomienda, y me dijo que el UPDATE extra no importaba en vez de reconocer el problema. Lo vi por el warning en el log, no porque la IA lo dijera.
- No validó qué caracteres puede tener el nombre de una lista. Con "AC/DC" se creaba un recurso que la misma API después no podía consultar ni borrar.
- Al proteger el 409 con la restricción `unique`, capturó cualquier error de integridad de la base como "nombre duplicado". Un texto demasiado largo terminaba diciendo "ya existe una lista" cuando la lista ni siquiera se había guardado. Además, el test que generó para ese caso validaba justo ese comportamiento equivocado.
- Dejó procesos de la API corriendo después de probar, lo que me ocupó puertos.
- Claude en chat redactó una primera versión de este AI-LOG que me atribuía cambios que en realidad hizo la IA por su cuenta (el JOIN FETCH del listado y la restricción `unique`). Claude Code lo detectó comparando con el historial y lo corregí. Me quedó la lección de verificar también lo que la IA escribe sobre la IA.

### ¿Qué parte del trabajo NO delegarías a la IA y por qué?

Comprobar que lo que dice la IA es cierto. En esta prueba los errores no aparecieron porque la IA los reportara, sino porque algo no cuadraba: el POST decía que la lista ya existía y el GET del mismo nombre decía que no; Hibernate soltó un warning sobre `@OrderColumn` que la IA había descrito como un costo sin importancia; una lista "AC/DC" se creaba pero después no se podía borrar. Ninguno de los 24 tests generados detectó esos casos, y uno de ellos (`crearTraduceViolacionDeUnicidadADuplicada`) daba por bueno el comportamiento equivocado. Si yo no pruebo a mano, la IA no se entera de lo que le falta a su propio código.

La seguridad tampoco la dejaría sin revisar. La respuesta de ChatGPT del ejercicio 3 se leía bien y dejaba una contraseña conocida escrita en el código y la consola de H2 activa en todos los ambientes. Qué rutas quedan abiertas, qué pasa si falta una variable de entorno y quién puede borrar qué son cosas que reviso yo, aunque el código lo escriba la IA.

Las decisiones que dependen del contexto. Me quedé en Angular 21 en vez de la 22 porque quien revise la prueba tiene que poder correrla, y eso la IA no lo sabía. Varias decisiones las tomé a partir de recomendaciones de Claude en chat, pero la IA no carga con el resultado: si algo falla en la entrevista o en producción, el que responde soy yo.

Y este registro. Claude en chat redactó una primera versión que me atribuía cambios que en realidad hizo la IA por su cuenta. Si delego la bitácora de lo que hizo la IA a la misma IA sin revisarla, el documento deja de servir para lo que existe.

### Autoría: qué porcentaje/partes fueron asistidas por IA vs. escritas a mano

Casi todo el código lo generó la IA. Lo mío fue dirigirla, probar y corregir el rumbo.

| Parte | IA | Yo |
|---|---|---|
| Refactor POO (ej. 1) | Código completo (Claude Code) | Elegí entre las alternativas que propuso y verifiqué la salida byte a byte |
| API, seguridad JWT y tests generados | Código completo (Claude Code) | Contrato, decisiones de diseño y seguridad en los prompts; revisé los logs y pedí las correcciones |
| Tests propios (4) | Código (Claude en chat) | Los adapté al proyecto (contraseñas, imports de Boot 4) y verifiqué que pasen |
| Bugs de "/" y de longitud | Corrección del código (Claude Code) | Los confirmé en Postman y describí el problema. El de longitud lo encontré yo; la idea de probar "/" vino de Claude en chat |
| Front (Angular) | Código completo (Claude Code) | Requisitos, decisiones (Angular 21, proxy, sessionStorage) y ajustes de diseño |
| Logo y favicon | ChatGPT | El prompt y la guía de estilo (Refero) |
| Pruebas manuales | La revisión del front en el navegador la hizo Claude en chat | Postman: contrato, seguridad, caracteres y longitudes |
| Ejercicio 3 | Respuesta de ChatGPT; Claude en chat me ayudó a armar la crítica | La contrasté con mi proyecto y comprobé la consola H2 sin el perfil `dev` |
| Este AI-LOG | Redactado con apoyo de Claude en chat | Revisé cada hecho contra lo que pasó y corregí lo que no coincidía |

El código que escribí a mano es poco: ajustes puntuales en los tests. Mi trabajo estuvo en los prompts, las decisiones, las pruebas y en no aceptar lo que no cuadraba.

## Anexo: prompts usados en la construcción

Los prompts de los ejercicios 1, 2 y 3 están textuales en su sección. Los de este anexo son los demás que le di a Claude Code, en orden. Los redacté de nuevo con ayuda de la IA para que se lean claros y sin errores de ortografía; no son copia textual, pero conservan lo que pedí en cada uno. Las confirmaciones cortas (por ejemplo, aprobar un commit) no están incluidas.

### 1. Estructura del repositorio
```
Voy a presentar una prueba técnica. Crea un repositorio con esta estructura: api/ (Spring Boot 3, Maven, Java 21), web/ (Angular), refactor-poo/, postman/, y en la raíz README.md y AI-LOG.md vacíos. Solo el esqueleto, sin implementación.
```
### 2. Exclusiones del repositorio
```
Excluye del repositorio los PDF del enunciado.
```
### 3. Refactor POO

Ver Ejercicio 1.

### 4. Verificación del refactor
```
Comparé la salida del original y la del refactor con Compare-Object y no hubo diferencias. ¿Es una comparación válida? Confirma que sea fiel al código original.
```
### 5. Archivos de prueba
```
Agrega al .gitignore los compilados y las salidas que generé al probar.
```
### 6. API REST

Ver Ejercicio 2.

### 7. Corrección de JPA
```
El log muestra el warning HHH160246: @OrderColumn no debe usarse en una relación con mappedBy, y por eso aparecen UPDATE extra. Cámbialo por @OrderBy("id") y elimina la columna posicion. Corre los tests y confirma que el warning desaparece.
```
### 8. Seguridad con JWT
```
Implementa autenticación con JWT usando el soporte nativo de Spring (oauth2-resource-server con NimbusJwtEncoder/NimbusJwtDecoder y HS256), sin librerías adicionales ni filtros propios. Reemplaza el SecurityConfig temporal.

- POST /auth/login devuelve un token que expira en una hora.
- Dos usuarios en memoria con BCrypt: USER (solo lectura) y ADMIN (acceso total).
- El secreto y las contraseñas vienen de variables de entorno; sin el secreto, la aplicación no arranca.
- Sesión stateless; si desactivas CSRF, justifica por qué aplica.
- 401 y 403 en JSON, con el mismo formato que los demás errores.
- Consola H2 solo en el perfil dev.
- Que los errores de autenticación y de acceso no terminen en 500.
- Ajusta los tests existentes sin agregar tests de seguridad; esos los escribo yo.
- Si levantas la API para probar, apágala al terminar.

Al final, explícame qué quedó abierto y por qué, y qué variables de entorno necesito.
```
### 9. Bug de nombres con barra
```
Al crear una lista llamada "AC/DC" el POST responde 201, pero el GET y el DELETE de /lists/AC%2FDC responden 400 con el HTML de Tomcat, porque el servidor rechaza %2F. La lista queda creada y no se puede consultar ni borrar. Valida en el POST que el nombre no contenga / ni \, con 400 y un mensaje claro en el mapa de errores. No agregues tests; ese lo escribo yo.
```
### 10. Frontend en Angular
```
Implementa el front en web/ con Angular (versión estable más reciente, componentes standalone), sin librerías de UI y con CSS propio, sencillo y ordenado. Pantallas: login contra POST /auth/login, tabla de listas con detalle de canciones al hacer clic, formulario de creación que permita agregar y quitar canciones, y borrado con confirmación. Reglas:

- Token en sessionStorage. Un interceptor lo envía en cada petición, excepto al login.
- Ante un 401, cerrar sesión y volver al login; ante un 403, informar que no hay permisos.
- Ocultar crear y borrar para el rol USER.
- Mostrar los errores del campo errores junto a cada campo.
- Sin CORS en el backend: proxy de Angular con destino API_URL, o http://localhost:8080 si no está definida.

Muéstrame la estructura de carpetas antes de escribir código.
```
### 11. Ajuste para celular
```
En celular (375 px) la tabla de listas se desborda y el botón Borrar queda cortado. En pantallas pequeñas, muestra cada lista como una tarjeta (nombre, descripción, número de canciones y botón al final) y evita que el título y el botón Nueva lista se vean apretados. No cambies nada más.
```
### 12. Barra superior y rediseño
```
Ajusta la barra superior para celular. Luego rediseña el front a partir de esta guía de estilo: tema oscuro, botones planos, esquinas de 4 px, sin sombras y un único color de acento para los enlaces.
```
### 13. Logo y favicon

Herramienta: ChatGPT (GPT-6.2 Astra Alto), con el .md de estilo de Refero adjunto como guía visual.

```
Diseña un logo y un favicon para una app de reproducción de música inspirada en Spotify. Sigue la guía visual adjunta y crea un símbolo propio que funcione sobre fondo oscuro (`#121212`), con blanco y azul señal (`#699FFF`). Entrega el logo en PNG transparente y el favicon en SVG e ICO. El símbolo debe reconocerse a 16 × 16 px.
```
### 14. Identidad visual
```
Usa el logo y el favicon del archivo adjunto; la app se llama Pulso. Agrega un fondo animado con GSAP. Mejora la barra superior con un avatar y un menú desplegable de opciones. Permite cambiar entre modo claro y oscuro con un efecto de transición.
```
### 15. Pantalla de carga y legibilidad
```
Crea una pantalla de carga a pantalla completa mientras se valida la sesión, con el efecto de pulso, el logo y el nombre, de 1,25 segundos y una frase como «Preparando tu escenario». Mantén el fondo animado, pero en las zonas donde se lee o se llena información agrega un panel difuminado para que no se vea tan transparente.
```
### 16. Bug de longitud reportada como duplicado

```
Encontré otro bug probando en Postman: si mando una descripción de 1001 caracteres, el POST responde 409 "Ya existe una lista con el nombre…", pero el GET de ese nombre da 404. La lista no se guarda: la base rechaza el valor por la longitud de la columna y el manejo de DataIntegrityViolationException lo reporta como nombre duplicado.

Arréglalo así:
- Valida longitudes en el DTO con @Size según las columnas (nombre 255, descripcion 1000, y los campos de canción), con 400 y el mensaje en el mapa de errores.
- Que solo la violación de la restricción unique del nombre se convierta en 409. Cualquier otro error de integridad no debe decir "ya existe".

No agregues tests, ese lo hago yo.
```
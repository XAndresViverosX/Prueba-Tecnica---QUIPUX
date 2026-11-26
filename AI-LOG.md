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

- **Validaciones básicas (nulos y títulos negativos).** No las pedí, Claude las agregó por su cuenta. Las dejé porque no cambian la salida (lo confirmé con la comparación byte a byte de abajo) y evitan crear un equipo o jugador en un estado inválido.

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
- Límites de longitud: la columna `nombre` es varchar(255) y `descripcion` varchar(1000). [PENDIENTE: resultado con 1001 caracteres]
- GET /lists sin ninguna lista: debería devolver `[]` con 200.

### Lo que implementé o corregí yo mismo

**Bug que encontré y corregí.** Probando en Postman, una lista con nombre "AC/DC" se creaba con 201, pero `GET` y `DELETE` de `/lists/AC%2FDC` respondían 400 con una página HTML de Tomcat, porque el servidor rechaza `%2F` en la URL por defecto. La lista quedaba creada y no había forma de consultarla ni borrarla por la API. Ninguno de los 24 tests generados lo detectaba. La corrección fue validar en el POST (`@Pattern` en el DTO) que el nombre no tenga `/` ni `\`, con 400 y el mensaje en el mapa de errores. Le pedí el cambio a la IA y escribí yo el test que lo cubre.

**Tests que agregué** (`PruebasPropiasIntegracionTest`). Son de integración con `@SpringBootTest`: login real, JWT real y base H2 real, sin mocks. Los tests de la IA mockean el servicio o simulan el JWT, así que nunca prueban la seguridad de punta a punta.

1. `usuarioConRolUserNoPuedeBorrarYLaListaSigueExistiendo`: admin crea una lista y user intenta borrarla → 403. Después compruebo que la lista sigue ahí, porque el código de respuesta solo no garantiza que no se haya borrado nada.
2. `tokenConRolCambiadoAManoEsRechazado`: tomo el token de user, edito el payload para que diga ADMIN y conservo la firma original → 401, y la lista no se borra. Simula una escalada de privilegios y prueba que la firma HS256 se valida de verdad.
3. `nombreConBarraSeRechazaYNoQuedaGuardado`: POST con "AC/DC" → 400 con el error en `errores.nombre`, y verifico en el GET que la lista no quedó guardada, que era justo el problema original.

Detalle que encontré al escribir el segundo: si el rol en el token no se llamara exactamente "USER", el `replace` no cambiaría nada y el test pasaría por la razón equivocada (un token sin modificar también funciona). Por eso agregué una aserción que confirma que el payload sí cambió antes de enviarlo.

Resultado: 27 tests, todos pasan.

## Ejercicio 3 — Revisión crítica de una sugerencia de seguridad

### Prompt(s) usado(s)

Asistente: ChatGPT [Modelo GPT-6.2 Astra Alto], en un chat nuevo, sin contexto del proyecto.

```
¿Cómo conecto mi API de Spring Boot a la base de datos H2 y cómo configuro las credenciales?
```

### Respuesta de la IA

![Captura de las preguntas de Claude](./docs/ai-log/ej3-respuesta-gpt.png)

Para desarrollo local, puedes ejecutar H2 **en memoria**, dentro de tu API. Configuras el usuario y la contraseña en `application.properties`. Cuando la aplicación se detiene, los datos se pierden. [h2database.com](https://h2database.com/html/features.html?utm_source=chatgpt.com)

### 1. Agrega H2 al proyecto

Si usas **Maven** y tu API ya tiene **Spring Data JPA** o **Spring JDBC**, agrega esta dependencia dentro de `<dependencies>` en tu `pom.xml`. [docs.spring.io](https://docs.spring.io/spring-boot/docs/3.0.x/reference/htmlsingle/?utm_source=chatgpt.com)

```xml
<dependency>
    <groupId>com.h2database</groupId>
    <artifactId>h2</artifactId>
    <scope>runtime</scope>
</dependency>
```

Si tu proyecto solo tiene **Spring Web** y quieres trabajar con `@Entity` y `JpaRepository`, agrega también `org.springframework.boot:spring-boot-starter-data-jpa`. [docs.spring.io](https://docs.spring.io/spring-boot/docs/3.0.x/reference/htmlsingle/?utm_source=chatgpt.com)

### 2. Configura la conexión y las credenciales

En `src/main/resources/application.properties`, agrega lo siguiente para tu entorno local. [h2database.com](https://h2database.com/html/features.html?utm_source=chatgpt.com)

```properties
spring.datasource.url=jdbc:h2:mem:miapi
spring.datasource.username=${H2_USER:sa}
spring.datasource.password=${H2_PASSWORD:clave-local}

spring.h2.console.enabled=true
```

Con ese ejemplo, **el usuario es `sa` y la contraseña es `clave-local`**. Para usar tus propias credenciales, define las variables de entorno `H2_USER` y `H2_PASSWORD` antes de arrancar la API. Spring usará sus valores en lugar de los predeterminados. [docs.spring.io](https://docs.spring.io/spring-boot/docs/3.0.x/reference/htmlsingle/?utm_source=chatgpt.com)

### 3. Comprueba la conexión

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
7. **Fuentes mezcladas.** Cita documentación de Spring Boot 3.0.x y de una versión 4.1-SNAPSHOT (que no es estable) en la misma respuesta. Lo de `spring-boot-h2console` para Boot 4 lo verifiqué contra mi proyecto y es correcto, pero la fuente no era confiable para asegurarlo.

### Decisiones tomadas

Cómo lo corregiría, y lo que ya quedó así en mi proyecto:

- **Sin valores por defecto para secretos.** En mi API el secreto del JWT y las contraseñas salen de variables de entorno sin valor por defecto: si falta alguna, la aplicación no arranca. Prefiero que falle al iniciar a que arranque con una clave conocida.
- **Consola solo en el perfil `dev`.** La configuración de la consola va en `application-dev.properties` y su cadena de seguridad (`H2ConsoleSecurityConfig`) tiene `@Profile("dev")`. Sin ese perfil la consola ni se registra; lo comprobé y responde 401.
- **Excepciones de seguridad solo para la consola.** La relajación de `frameOptions` y CSRF aplica únicamente a `/h2-console/**` en esa cadena aparte, no a toda la API.
- **Credenciales de prueba solo en tests.** Las únicas contraseñas escritas en el repo están en `src/test/resources/application-test.properties` y solo las cargan los tests.
- **Datasource de H2:** mi proyecto usa `sa` sin contraseña. Lo acepto porque la base vive en memoria, dentro del mismo proceso de la API, y solo se puede entrar a ella por la consola, que está restringida al perfil `dev`. Para una base real usaría un usuario de la aplicación con permisos mínimos y la contraseña desde un gestor de secretos (por ejemplo Azure Key Vault), nunca escrita en el properties.
- **`spring.jpa.open-in-view=false`:** lo dejó la IA y lo acepto. Con eso, Hibernate no puede hacer consultas escondidas mientras se arma la respuesta JSON, y cualquier carga perezosa olvidada falla en desarrollo en vez de convertirse en un N+1 silencioso.
- **En producción no usaría H2.** Pondría una base real (PostgreSQL, por ejemplo) con credenciales inyectadas por el entorno de despliegue.

### Decisiones tomadas

---

## Construcción de la API y el front: decisiones y correcciones a la IA

- Versión: pedí Spring Boot 3 y la IA me avisó que la 3.5 ya no tiene soporte gratuito (desde el 30/06/2026). Acepté subir a 4.2.0 porque el proyecto todavía no tenía código.
- N+1 en GET /lists: la IA solo puso JOIN FETCH en el GET por nombre. Le pedí agregarlo también al listado general, porque si no se hace una consulta de canciones por cada lista. Lo verifiqué con el log SQL: una sola consulta.
- Condición de carrera en el 409: la propuesta validaba duplicados solo con `existsByNombre`. Si llegan dos POST iguales al mismo tiempo, los dos pasan la validación. Pedí además una restricción `unique` en la columna y que esa violación también responda 409.
- `@OrderColumn` mal usado: la IA lo puso en una relación con `mappedBy`, Hibernate lo advirtió en el log (HHH160246) y generaba un UPDATE extra por canción. La IA lo había presentado como un costo sin importancia. Lo cambié a `@OrderBy("id")`.
- Procesos colgados: la IA dejó una instancia de la API corriendo (en el 8099) después de sus pruebas y tuve que detenerla. Aparte, en mi equipo el 8080 lo ocupa otro servicio (AgentService), así que corro la API con `--server.port=8081`. El proyecto sigue en 8080 por defecto.
- Seguridad JWT: pedí usar el soporte de Spring (oauth2-resource-server con Nimbus, HS256) en vez de jjwt con un filtro escrito a mano, para no reimplementar validación de tokens. El secreto y las contraseñas salen de variables de entorno y la app no arranca si faltan.
- La IA sobrescribió el `toString()` de `LoginRequest` para que la contraseña no termine en un log. No se lo pedí y lo acepté: un `record` imprime todos sus campos por defecto.
- CSRF desactivado: lo acepté porque el token viaja en el header `Authorization` y no hay cookies ni sesión. Si el token pasara a una cookie, habría que volver a activarlo.
- Con `denyAll`, una ruta mal escrita como `/list` responde 403 en vez de 404. Lo noté probando en Postman. Es más seguro (no revela qué rutas existen), pero confunde al depurar.
- Spring Security 7 publica solo el endpoint `/.well-known/oauth-protected-resource`. No lo pedí; la IA lo descubrió en las pruebas. Es metadata pública del RFC 9728 y lo dejé.
- Login con token vencido: si una petición a /auth/login lleva un Bearer inválido, Spring responde 401 antes de llegar al endpoint, aunque la ruta sea pública. Lo encontré en Postman porque el login heredaba el token de la colección. Lo tengo en cuenta para el front: el interceptor no debe enviar el token a /auth/login.

- Versión de Angular: la IA propuso que actualizara Node para usar Angular 22.3, que pide Node 24.15 o más reciente. Me quedé en Angular 21 (LTS), que funciona con mi Node 24.14. La prueba la tiene que poder ejecutar quien la revise, y exigir una versión de Node más nueva lo complica sin aportarle nada a este proyecto. En el backend sí subí a Spring Boot 4.2 porque la 3.5 ya no tenía soporte; aquí la 21 sí lo tiene.
- Estructura del front: acepté la propuesta de `core/` para lo que usa toda la app (sesión, interceptor, guards, modelos) y `features/` con una carpeta por pantalla.
- Confirmación de borrado: acepté un diálogo propio con `<dialog>` nativo en vez de `confirm()` del navegador, que bloquea la página y no sigue el estilo de la app.
- Front probado en el navegador como ADMIN y como USER: creación con canciones, 409 junto al campo, validación de "/" antes de enviar, borrado con confirmación, guard de /nueva-lista para USER y un DELETE forzado con token de USER (403, la lista no se borró). Encontré que en celular la tabla se salía de la pantalla y pedí mostrar tarjetas en pantallas pequeñas.
- El rol que muestra el front sale de leer el JWT sin verificar la firma. Lo acepté porque solo decide qué botones mostrar; quien autoriza de verdad es la API, y lo comprobé con el DELETE forzado.

---

## Reflexión final (obligatoria)

### ¿Dónde falló, alucinó o se equivocó la IA durante esta prueba?

- Usó `@OrderColumn` en una relación bidireccional, que Hibernate no recomienda, y me dijo que el UPDATE extra no importaba en vez de reconocer el problema. Lo vi por el warning en el log, no porque la IA lo dijera.
- Dejó pasar el N+1 en el listado general y la condición de carrera del 409. Las dos las tuve que pedir yo.
- No validó qué caracteres puede tener el nombre de una lista. Con "AC/DC" se crea un recurso que la misma API después no puede consultar ni borrar.

### ¿Qué parte del trabajo NO delegarías a la IA y por qué?

### Autoría: qué porcentaje/partes fueron asistidas por IA vs. escritas a mano

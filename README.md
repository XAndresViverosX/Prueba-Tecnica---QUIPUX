<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/img/logo-pulso-oscuro.svg">
    <img src="docs/img/logo-pulso-claro.svg" alt="Pulso" width="300">
  </picture>
</p>

<h1 align="center">Prueba técnica Quipux — Listas de reproducción</h1>

<p align="center">
  API REST con Spring Boot y front en Angular para gestionar listas de reproducción y sus canciones.
</p>

<p align="center">
  <img alt="Java 21" src="https://img.shields.io/badge/Java-21-121212?logo=openjdk&logoColor=white">
  <img alt="Spring Boot 4.2" src="https://img.shields.io/badge/Spring%20Boot-4.2-121212?logo=springboot&logoColor=6db33f">
  <img alt="Angular 21" src="https://img.shields.io/badge/Angular-21-121212?logo=angular&logoColor=white">
  <img alt="Tests" src="https://img.shields.io/badge/tests-28%20API%20%2B%201%20web-699fff">
</p>

---

## Contenido del repositorio

| Carpeta | Qué contiene |
|---|---|
| [`api/`](api) | API REST en Spring Boot 4.2 con Java 21, Maven (con wrapper), JPA sobre H2 en memoria y seguridad con JWT. |
| [`web/`](web) | Front en Angular 21 (componentes standalone) llamado **Pulso**: login, listas, detalle, creación y borrado. |
| [`refactor-poo/`](refactor-poo) | Ejercicio de refactorización a POO. `original/` tiene el código del enunciado y `src/` la versión refactorizada, con salida idéntica. |
| [`postman/`](postman) | Colección de Postman para probar la API. |
| [`AI-LOG.md`](AI-LOG.md) | Bitácora del uso de IA: prompts, qué se aceptó, qué se corrigió y cómo se verificó. |
| [`TEORIA.md`](TEORIA.md) | Respuestas de la prueba teórica: partí de un borrador hecho con Claude en chat y las reescribí con mis palabras. |
| [Análisis de seguridad](AI-LOG.md#ejercicio-3--revisión-crítica-de-una-sugerencia-de-seguridad) | Revisión crítica de la respuesta de IA sobre H2 y credenciales (ejercicio 3 del AI-LOG). |

### Estructura de la API

```
api/src/main/java/com/quipux/api
├── config/       SecurityConfig, H2ConsoleSecurityConfig (perfil dev), propiedades de JWT y usuarios
├── controller/   ListaReproduccionController (/lists), AuthController (/auth/login)
├── dto/          Records de entrada y salida (ListaReproduccionDto, CancionDto, LoginRequest, TokenResponse)
├── entity/       ListaReproduccion y Cancion (@OneToMany con cascade, orphanRemoval y @OrderBy)
├── exception/    GlobalExceptionHandler (@RestControllerAdvice) y excepciones de negocio
├── mapper/       Conversión entre entidades y DTOs
├── repository/   Consultas con JOIN FETCH para evitar N+1
├── security/     Emisión del JWT y respuestas 401/403 en JSON
└── service/      Reglas de negocio (duplicados, 404, borrado)
```

### Estructura del front

```
web/src/app
├── core/       Sesión e interceptor, guards, servicio de la API, modelos, avisos,
│               tema claro/oscuro, fondo animado y pantalla de carga
├── shared/     Logo, botón de tema, diálogo de confirmación y lectura de errores de la API
└── features/   layout (barra superior), login y listas (tabla, detalle y formulario)
```

---

## Requisitos

| Herramienta | Versión | Notas |
|---|---|---|
| JDK | 21 | Probado con Temurin 21. |
| Node.js | 22.12 o superior (probado con 24.14) | Lo exige Angular 21. |
| npm | 10 o superior | Viene con Node. |
| Maven | — | No hace falta instalarlo: el proyecto trae `mvnw`. |

---

## Cómo correr la API

### 1. Variables de entorno

La API **no arranca** si falta alguna de estas variables. No hay valores por defecto en el código.

| Variable | Para qué sirve | Regla |
|---|---|---|
| `JWT_SECRET` | Clave con la que se firman los tokens (HS256). | Mínimo 32 caracteres. |
| `USER_PASSWORD` | Contraseña del usuario `user`. | No puede estar vacía. |
| `ADMIN_PASSWORD` | Contraseña del usuario `admin`. | No puede estar vacía. |

PowerShell:

```powershell
$env:JWT_SECRET = "una-clave-larga-de-al-menos-32-caracteres"
$env:USER_PASSWORD = "clave-user"
$env:ADMIN_PASSWORD = "clave-admin"
```

Bash:

```bash
export JWT_SECRET="una-clave-larga-de-al-menos-32-caracteres"
export USER_PASSWORD="clave-user"
export ADMIN_PASSWORD="clave-admin"
```

### 2. Arrancar

Desde `api/`:

```powershell
.\mvnw spring-boot:run
```

La API queda en `http://localhost:8080`. Para usar otro puerto:

```powershell
.\mvnw spring-boot:run "-Dspring-boot.run.arguments=--server.port=8081"
```

En Linux o macOS se usa `./mvnw` con los mismos argumentos.

### 3. Perfil `dev` (consola H2)

La consola de H2 solo existe con el perfil `dev`:

```powershell
.\mvnw spring-boot:run "-Dspring-boot.run.profiles=dev"
```

| Dato | Valor |
|---|---|
| URL | `http://localhost:8080/h2-console` |
| JDBC URL | `jdbc:h2:mem:listasdb` |
| Usuario | `sa` |
| Contraseña | *(vacía)* |

La base es **en memoria**: los datos se pierden al detener la API.

### Endpoints

| Método | Ruta | Rol | Respuestas |
|---|---|---|---|
| `POST` | `/auth/login` | Público | `200` con el token · `400` campos vacíos · `401` credenciales incorrectas |
| `GET` | `/lists` | USER o ADMIN | `200` con todas las listas |
| `GET` | `/lists/{listName}` | USER o ADMIN | `200` · `404` si no existe |
| `POST` | `/lists` | ADMIN | `201` con `Location` y el cuerpo · `400` nombre nulo, vacío o con `/` o `\`, o algún campo más largo de lo permitido · `409` nombre repetido |
| `DELETE` | `/lists/{listName}` | ADMIN | `204` · `404` si no existe |

Sin token, o con un token inválido o vencido, la respuesta es `401`. Con un token válido pero sin el rol necesario, `403`.

### Ejemplo de uso

```bash
# 1. Login
curl -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{"usuario":"admin","contrasena":"clave-admin"}'
# → {"token":"eyJ...","tipo":"Bearer","expiraEn":3600}

# 2. Crear una lista
curl -X POST http://localhost:8080/lists \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
        "nombre": "Lista 1",
        "descripcion": "Lista de canciones de Spotify",
        "canciones": [
          {"titulo": "Bohemian Rhapsody", "artista": "Queen", "album": "A Night at the Opera", "anno": "1975", "genero": "Rock"}
        ]
      }'
# → 201 Created, Location: http://localhost:8080/lists/Lista%201
```

### Formato de los errores

Todos los errores, incluidos 401 y 403, responden en JSON con el formato [`ProblemDetail`](https://www.rfc-editor.org/rfc/rfc9457). Los de validación traen además el mapa `errores`, con un mensaje por campo:

```json
{
  "title": "Datos inválidos",
  "status": 400,
  "detail": "La petición tiene campos inválidos",
  "errores": { "nombre": "El nombre de la lista es obligatorio" }
}
```

---

## Cómo correr el front

Con la API corriendo, desde `web/`:

```powershell
npm install
npm start
```

El front queda en `http://localhost:4200`.

El front llama a la API a través del **proxy de desarrollo de Angular**, así que la API no necesita CORS. El destino sale de la variable `API_URL`; si no está definida, usa `http://localhost:8080`:

```powershell
$env:API_URL = "http://localhost:8081"; npm start
```

Al arrancar, la consola muestra a dónde apunta: `[proxy] /auth y /lists -> http://localhost:8081`.

Lo que incluye el front:

- **Sesión:** login con el token en `sessionStorage`. Un interceptor envía el token en cada petición, excepto al login.
- **Errores de autorización:** con un `401` se cierra la sesión y se vuelve al login; con un `403` aparece un aviso de falta de permisos.
- **Según el rol:** para el rol USER se ocultan crear y borrar (la API también lo bloquea).
- **Errores de validación:** los de la API aparecen junto a cada campo.
- **Apariencia:** tema claro y oscuro con transición, fondo animado con GSAP, pantalla de carga al validar la sesión y diseño adaptado a celular.

Para generar la versión de producción:

```powershell
npm run build
```

---

## Usuarios de prueba

| Usuario | Rol | Permisos | Contraseña |
|---|---|---|---|
| `user` | USER | Solo lectura: listar y ver detalle. | La de `USER_PASSWORD` |
| `admin` | ADMIN | Todo: listar, ver, crear y borrar. | La de `ADMIN_PASSWORD` |

Los usuarios viven en memoria y sus contraseñas se guardan con BCrypt. El token dura **1 hora**.

---

## Tests

### API

Desde `api/`:

```powershell
.\mvnw test
```

| Clase | Tipo | Tests |
|---|---|---|
| `ListaReproduccionServiceTest` | Unitarios del servicio con Mockito | 8 |
| `ListaReproduccionControllerTest` | Controlador con `@WebMvcTest` y JWT simulado | 11 |
| `ListaReproduccionRepositoryTest` | Repositorio con `@DataJpaTest` y H2 | 4 |
| `PruebasPropiasIntegracionTest` | Integración de punta a punta: login, JWT y base reales, sin mocks | 4 |
| `ApiApplicationTests` | Arranque del contexto | 1 |
| **Total** | | **28** |

Los tests no necesitan variables de entorno: usan el perfil `test`, con valores propios en `src/test/resources/application-test.properties`.

### Front

Desde `web/`:

```powershell
npm test
```

### Refactor POO

El refactor tiene que producir exactamente la misma salida que el código original. Para comprobarlo byte a byte desde `refactor-poo/`:

```powershell
javac -encoding UTF-8 -d out-orig original/Equipo.java
javac -encoding UTF-8 -d out src/*.java
cmd /c "java -cp out-orig Equipo > salida-original.txt && java -cp out Main > salida-refactor.txt"
fc.exe /b salida-original.txt salida-refactor.txt
```

El resultado esperado es `FC: no se han encontrado diferencias`.

---

## Colección de Postman

En `postman/` está la colección para probar la API:

1. Importa en Postman los archivos de la carpeta `postman/`.
2. Ajusta la URL base si la API no corre en `http://localhost:8080`.
3. Ejecuta primero el login con `admin` o `user` y la contraseña que definiste en las variables de entorno. El login guarda el token en una variable de la colección.
4. El resto de peticiones usan ese token como `Bearer`, heredado de la colección.

> La petición de login no debe enviar el token heredado de la colección. Si va un token vencido, Spring responde `401` antes de llegar al endpoint, aunque la ruta sea pública.

---

## Alcance

La API implementa exactamente el contrato del enunciado. No hay endpoint para modificar una lista existente ni para agregarle canciones: las canciones se envían al crearla. Si se necesitara, lo natural sería `POST /lists/{listName}/canciones` para agregar una y `PUT /lists/{listName}` para reemplazar la lista completa, con las mismas reglas de seguridad (solo ADMIN).

Otras decisiones y límites conocidos:

- **Base de datos en memoria:** H2, como sugiere el enunciado. Los datos se pierden al reiniciar.
- **Nombres de lista:** no pueden contener `/` ni `\`, porque el nombre viaja en la URL y Tomcat rechaza `%2F` y `%5C`. Sin esta regla se podía crear una lista que después no se podía consultar ni borrar.
- **Longitudes:** nombre hasta 255 caracteres, descripción hasta 1000 y cada campo de canción hasta 255. Si se pasan, la API responde `400` con el error por campo.
- **Usuarios fijos:** son dos usuarios en memoria, sin registro ni gestión de usuarios. No hay *refresh token*: al vencer el token hay que volver a iniciar sesión.
- **Rutas no definidas:** responden `403` en lugar de `404`, porque la configuración de seguridad niega por defecto todo lo que no está declarado.
- **CORS:** no está habilitado. En desarrollo el front usa el proxy de Angular; para un despliegue con front y API en orígenes distintos habría que configurarlo.

---

## Autoría IA

Usé IA durante toda la prueba, incluida la prueba teórica: ahí partí de respuestas redactadas con Claude en chat, las revisé y las reescribí con mis palabras. El detalle de cada interacción (prompts, qué acepté, qué rechacé o corregí y cómo lo verifiqué) está en [`AI-LOG.md`](AI-LOG.md).

**Herramientas:** Claude Code para el código, Claude en chat para planear, sugerir casos de prueba, redactar documentación y el borrador de la prueba teórica, y ChatGPT para el ejercicio 3 y el logo. La guía visual del front es de [Refero Styles](https://styles.refero.design/style/35f89ccd-614d-4f8f-9cce-bb94309df237).

**Generado por IA, con mis requisitos y mi revisión:**

- Casi todo el código: refactor POO, API, seguridad con JWT, los 24 tests generados y el front completo.
- El código de los 4 tests de `PruebasPropiasIntegracionTest`, que me dio Claude en chat y que adapté al proyecto (contraseñas de prueba, imports de Spring Boot 4).
- Las correcciones de los dos bugs que encontré, a partir de mi descripción.
- El logo y el favicon.
- La redacción de este README y del AI-LOG, que revisé contra lo que pasó.
- El borrador de las respuestas de la prueba teórica, que revisé y reescribí con mis palabras.

**Hecho o decidido por mí:**

- El contrato y las reglas de cada prompt, y las decisiones de diseño, seguridad y versiones (por ejemplo, Spring Boot 4.2 pero Angular 21, para que la prueba corra con la versión de Node de quien la revise).
- Las pruebas manuales en Postman: contrato, seguridad, caracteres especiales y longitudes.
- Dos bugs encontrados en esas pruebas: listas con `/` en el nombre que no se podían consultar ni borrar, y textos demasiado largos que la API reportaba como "nombre duplicado" sin haber guardado nada.
- La revisión de lo que generó la IA y las correcciones que pedí, documentadas en el AI-LOG.
- La versión final de la prueba teórica, escrita con mis palabras.

El código escrito a mano es poco: ajustes puntuales en los tests. Mi trabajo estuvo en dirigir a la IA, probar y no aceptar lo que no cuadraba.
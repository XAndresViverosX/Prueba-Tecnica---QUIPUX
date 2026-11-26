package com.quipux.api.exception;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Traduce las excepciones a respuestas HTTP con cuerpo ProblemDetail (RFC 9457).
 * Hereda de ResponseEntityExceptionHandler para cubrir también los errores
 * estándar de Spring MVC (JSON mal formado, método no soportado, etc.).
 */
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(ListaNoEncontradaException.class)
    public ProblemDetail manejarNoEncontrada(ListaNoEncontradaException ex) {
        return problema(HttpStatus.NOT_FOUND, "Lista no encontrada", ex.getMessage());
    }

    @ExceptionHandler(ListaDuplicadaException.class)
    public ProblemDetail manejarDuplicada(ListaDuplicadaException ex) {
        return problema(HttpStatus.CONFLICT, "Lista duplicada", ex.getMessage());
    }

    /**
     * 401. Llega aquí tanto desde el login (credenciales incorrectas) como desde
     * el entry point de la cadena de seguridad (sin token, token inválido o expirado).
     * Va antes del manejador genérico para que no termine en 500.
     */
    @ExceptionHandler(AuthenticationException.class)
    public ProblemDetail manejarAutenticacion(AuthenticationException ex) {
        String detalle = switch (ex) {
            case BadCredentialsException e -> "Usuario o contraseña incorrectos";
            case OAuth2AuthenticationException e -> "El token es inválido o expiró";
            default -> "Se requiere autenticación";
        };
        return problema(HttpStatus.UNAUTHORIZED, "No autenticado", detalle);
    }

    /** 403: autenticado pero sin el rol necesario. */
    @ExceptionHandler(AccessDeniedException.class)
    public ProblemDetail manejarAccesoDenegado(AccessDeniedException ex) {
        return problema(HttpStatus.FORBIDDEN, "Acceso denegado",
                "No tiene permisos para realizar esta operación");
    }

    @ExceptionHandler(Exception.class)
    public ProblemDetail manejarInesperada(Exception ex) {
        log.error("Error no controlado", ex);
        return problema(HttpStatus.INTERNAL_SERVER_ERROR, "Error interno",
                "Ocurrió un error inesperado");
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException ex, HttpHeaders headers,
            HttpStatusCode status, WebRequest request) {

        Map<String, String> errores = new LinkedHashMap<>();
        ex.getBindingResult().getFieldErrors()
                .forEach(e -> errores.putIfAbsent(e.getField(), e.getDefaultMessage()));

        ProblemDetail problema = problema(HttpStatus.BAD_REQUEST, "Datos inválidos",
                "La petición tiene campos inválidos");
        problema.setProperty("errores", errores);
        return ResponseEntity.badRequest().body(problema);
    }

    private static ProblemDetail problema(HttpStatus status, String titulo, String detalle) {
        ProblemDetail problema = ProblemDetail.forStatusAndDetail(status, detalle);
        problema.setTitle(titulo);
        return problema;
    }
}

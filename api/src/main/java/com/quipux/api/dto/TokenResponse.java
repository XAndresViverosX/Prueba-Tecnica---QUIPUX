package com.quipux.api.dto;

/**
 * @param token    JWT firmado con HS256
 * @param tipo     siempre "Bearer"
 * @param expiraEn segundos de validez del token
 */
public record TokenResponse(String token, String tipo, long expiraEn) {
}

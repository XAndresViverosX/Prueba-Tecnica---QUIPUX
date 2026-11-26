package com.quipux.api.security;

import com.quipux.api.config.JwtProperties;
import com.quipux.api.config.SecurityConfig;
import com.quipux.api.dto.TokenResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
public class JwtTokenService {

    private static final String PREFIJO_ROL = "ROLE_";

    private final JwtEncoder encoder;
    private final JwtProperties props;

    public JwtTokenService(JwtEncoder encoder, JwtProperties props) {
        this.encoder = encoder;
        this.props = props;
    }

    public TokenResponse generar(Authentication autenticacion) {
        Instant ahora = Instant.now();
        List<String> roles = autenticacion.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .filter(a -> a.startsWith(PREFIJO_ROL))
                .map(a -> a.substring(PREFIJO_ROL.length()))
                .toList();

        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(props.emisor())
                .subject(autenticacion.getName())
                .issuedAt(ahora)
                .expiresAt(ahora.plus(props.expiracion()))
                .claim(SecurityConfig.CLAIM_ROLES, roles)
                .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();

        String token = encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
        return new TokenResponse(token, "Bearer", props.expiracion().toSeconds());
    }
}

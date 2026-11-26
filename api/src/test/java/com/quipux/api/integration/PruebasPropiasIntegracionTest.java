package com.quipux.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

/**
 * Tests escritos por mí (no generados por la IA).
 * Usan la aplicación completa: login real, JWT real y base H2 real, sin mocks.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class PruebasPropiasIntegracionTest {

    // Copia aquí las contraseñas de src/test/resources/application-test.properties
    private static final String PASS_ADMIN = "admin-test";
    private static final String PASS_USER = "user-test";

    @Autowired
    private MockMvc mockMvc;

    @Test
    void usuarioConRolUserNoPuedeBorrarYLaListaSigueExistiendo() throws Exception {
        String tokenAdmin = login("admin", PASS_ADMIN);
        String tokenUser = login("user", PASS_USER);

        crearLista(tokenAdmin, "ListaSeguridad1");

        mockMvc.perform(delete("/lists/ListaSeguridad1")
                        .header("Authorization", "Bearer " + tokenUser))
                .andExpect(status().isForbidden());

        // No basta con el 403: confirmo que la lista no se borró
        mockMvc.perform(get("/lists/ListaSeguridad1")
                        .header("Authorization", "Bearer " + tokenUser))
                .andExpect(status().isOk());
    }

    @Test
    void tokenConRolCambiadoAManoEsRechazado() throws Exception {
        String tokenAdmin = login("admin", PASS_ADMIN);
        String tokenUser = login("user", PASS_USER);

        crearLista(tokenAdmin, "ListaSeguridad2");

        // Simulo un atacante: edita el payload para darse rol ADMIN y deja la firma original
        String[] partes = tokenUser.split("\\.");
        String payload = new String(Base64.getUrlDecoder().decode(partes[1]), StandardCharsets.UTF_8);
        String payloadFalso = payload.replace("USER", "ADMIN");

        // Si el rol no se llamara "USER" el replace no haría nada y el test pasaría por la razón equivocada
        assertThat(payloadFalso).isNotEqualTo(payload);

        String tokenFalso = partes[0] + "."
                + Base64.getUrlEncoder().withoutPadding()
                .encodeToString(payloadFalso.getBytes(StandardCharsets.UTF_8))
                + "." + partes[2];

        mockMvc.perform(delete("/lists/ListaSeguridad2")
                        .header("Authorization", "Bearer " + tokenFalso))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/lists/ListaSeguridad2")
                        .header("Authorization", "Bearer " + tokenAdmin))
                .andExpect(status().isOk());
    }

    @Test
    void nombreConBarraSeRechazaYNoQuedaGuardado() throws Exception {
        String tokenAdmin = login("admin", PASS_ADMIN);

        mockMvc.perform(post("/lists")
                        .header("Authorization", "Bearer " + tokenAdmin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"AC/DC\",\"descripcion\":\"rock\",\"canciones\":[]}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errores.nombre").exists());

        // El bug original era que la lista quedaba creada y no se podía borrar: confirmo que no se guardó
        mockMvc.perform(get("/lists")
                        .header("Authorization", "Bearer " + tokenAdmin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.nombre == 'AC/DC')]").isEmpty());
    }

    private void crearLista(String token, String nombre) throws Exception {
        mockMvc.perform(post("/lists")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"%s\",\"descripcion\":\"test\",\"canciones\":[]}".formatted(nombre)))
                .andExpect(status().isCreated());
    }

    private String login(String usuario, String contrasena) throws Exception {
        String respuesta = mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"usuario\":\"%s\",\"contrasena\":\"%s\"}".formatted(usuario, contrasena)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(respuesta, "$.token");
    }

    @Test
    void descripcionDemasiadoLargaDa400YNoSeReportaComoDuplicado() throws Exception {
        String tokenAdmin = login("admin", PASS_ADMIN);
        String descripcionLarga = "a".repeat(1001);

        mockMvc.perform(post("/lists")
                        .header("Authorization", "Bearer " + tokenAdmin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"ListaLarga\",\"descripcion\":\"%s\",\"canciones\":[]}"
                                .formatted(descripcionLarga)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errores.descripcion").exists());

        // Antes del arreglo respondía 409 "ya existe" aunque la lista nunca se guardó
        mockMvc.perform(get("/lists/ListaLarga")
                        .header("Authorization", "Bearer " + tokenAdmin))
                .andExpect(status().isNotFound());
    }
}
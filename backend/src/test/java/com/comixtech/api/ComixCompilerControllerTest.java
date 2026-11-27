package com.comixtech.api;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class ComixCompilerControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String readSample(String filename) throws Exception {
        Path path = Path.of("src/main/test/resources", filename);
        return Files.readString(path, StandardCharsets.UTF_8);
    }

    @Test
    void healthEndpointReturnsUp() throws Exception {
        mockMvc.perform(get("/api/comix/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.grammar").value("Comix.g4"));
    }

    @Test
    void compilesOfficialClasificadorCacomixtleSuccessfully() throws Exception {
        String code = readSample("clasificador_cacomixtle.cmx");
        String payload = objectMapper.writeValueAsString(Map.of(
                "code", code,
                "includeTokens", true,
                "includeParseTree", true
        ));

        mockMvc.perform(post("/api/comix/compile")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.errors", empty()))
                .andExpect(jsonPath("$.prints", not(empty())))
                .andExpect(jsonPath("$.variables.nombre_modelo").value("Red-BioAcustica-Cacomixtle-v1"))
                .andExpect(jsonPath("$.parseTree", containsString("ClasificadorCacomixtle")))
                .andExpect(jsonPath("$.tokenCount", greaterThan(20)));
    }

    @Test
    void compilesValido1VisitorCompletoAndComputesPrecedence() throws Exception {
        String code = readSample("valido1_visitor_completo.cmx");
        String payload = objectMapper.writeValueAsString(Map.of(
                "code", code,
                "includeTokens", false,
                "includeParseTree", false
        ));

        mockMvc.perform(post("/api/comix/compile")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.variables.resultado_aritmetico").value(18))
                .andExpect(jsonPath("$.prints", hasItem(containsString("exactamente 18"))));
    }

    @Test
    void rejectsInvalido1TresCaminosWithSyntaxErrors() throws Exception {
        String code = readSample("invalido1_tres_caminos.cmx");
        String payload = objectMapper.writeValueAsString(Map.of("code", code));

        mockMvc.perform(post("/api/comix/compile")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.errors", not(empty())))
                .andExpect(jsonPath("$.errors[0].line", greaterThan(0)));
    }

    @Test
    void rejectsInvalido2PalabrasProhibidas() throws Exception {
        String code = readSample("invalido2_palabras_prohibidas.cmx");
        String payload = objectMapper.writeValueAsString(Map.of("code", code));

        mockMvc.perform(post("/api/comix/validate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.errors", not(empty())));
    }

    @Test
    void capturesDivisionByZeroWarningWithoutCrashing() throws Exception {
        String code = readSample("invalido3_visitor_division_cero.cmx");
        String payload = objectMapper.writeValueAsString(Map.of("code", code));

        mockMvc.perform(post("/api/comix/compile")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.warnings", hasItem(containsString("División entre cero"))));
    }
}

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
import java.util.List;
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
    void compilesValido2ExpresionesTareaAndEvaluatesAllNineExpressions() throws Exception {
        String code = readSample("valido2_expresiones_tarea.cmx");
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
                .andExpect(jsonPath("$.errors", empty()))
                .andExpect(jsonPath("$.variables.exp1").value(8))
                .andExpect(jsonPath("$.variables.exp2").value(7))
                .andExpect(jsonPath("$.variables.exp3").value(30))
                .andExpect(jsonPath("$.variables.exp5").value(14))
                .andExpect(jsonPath("$.variables.exp6").value(true))
                .andExpect(jsonPath("$.variables.exp7").value(false))
                .andExpect(jsonPath("$.variables.exp8").value(6))
                .andExpect(jsonPath("$.variables.exp9").value(11));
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

    @Test
    void capturesUndeclaredVariableWarningInInvalido4() throws Exception {
        String code = readSample("invalido4_visitor_variable_no_declarada.cmx");
        String payload = objectMapper.writeValueAsString(Map.of("code", code));

        mockMvc.perform(post("/api/comix/compile")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.warnings", hasItem(containsString("variable_fantasma"))))
                .andExpect(jsonPath("$.warnings", hasItem(containsString("línea"))));
    }

    @Test
    void capturesModuloByZeroAndUndeclaredAdjustWarnings() throws Exception {
        String code = """
                arquitectura PruebaModuloYAjuste :
                  sinapsis indice x <- 10 % 0
                  ajustar sin_declarar <- x + 5
                  proyectar sin_declarar
                ;
                """;
        String payload = objectMapper.writeValueAsString(Map.of("code", code));

        mockMvc.perform(post("/api/comix/compile")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.warnings", hasItem(containsString("Módulo entre cero"))))
                .andExpect(jsonPath("$.warnings", hasItem(containsString("sin declaración previa"))))
                .andExpect(jsonPath("$.variables.sin_declarar").value(5));
    }

    @Test
    void stopsInfiniteLoopAtSafetyLimitWithWarning() throws Exception {
        String code = """
                arquitectura BucleInfinito :
                  sinapsis indice ciclos <- 0
                  entrenar converger activo :
                    ajustar ciclos <- ciclos + 1
                  ;
                  proyectar ciclos
                ;
                """;
        String payload = objectMapper.writeValueAsString(Map.of("code", code));

        mockMvc.perform(post("/api/comix/compile")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.variables.ciclos").value(1000))
                .andExpect(jsonPath("$.warnings", hasItem(containsString("límite de seguridad"))));
    }

    @Test
    void handlesWindowsCrlfLineEndingsWithMultilineBananaComments() throws Exception {
        String code = "🍌\r\nComentario multilínea Windows CRLF\r\n🍌\r\n"
                + "arquitectura DemoCrlf :\r\n"
                + "  sinapsis indice v <- 🐒2 + 3🐵 * 4\r\n"
                + "  proyectar \"OK:\", v\r\n"
                + ";\r\n";
        String payload = objectMapper.writeValueAsString(Map.of("code", code));

        mockMvc.perform(post("/api/comix/compile")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.variables.v").value(20))
                .andExpect(jsonPath("$.prints[0]").value("OK: 20"));
    }

    @Test
    void compilesFrontendHeroAndTutorialSolutionsSuccessfully() throws Exception {
        List<String> snippets = List.of(
                """
                🍌 Hero snippet
                arquitectura InstintoComix :
                  sinapsis tensor entrada <- [[0.90, 0.40], [0.25, 0.80]]
                  sinapsis tensor pesos <- [[0.50, -0.20], [0.30, 0.75]]
                  sinapsis tensor sesgo <- [0.05, 0.05]
                  sinapsis tensor salida <- [0.0, 0.0]
                  sinapsis peso error <- 0.42
                  sinapsis indice epoca <- 1
                  ingestar "sierra_michoacan.cmx_data" -> entrada
                  entrenar converger 🐒epoca <= 20 && 🐒error > 0.10🐵🐵 :
                    ajustar salida <- 🐒entrada @ pesos + sesgo ~> salida🐵
                    ajustar error <- error - 🐒error * 0.08 ^ 2🐵
                    ajustar epoca <- epoca + 1
                  ;
                  proyectar "Convergencia:", error, activo
                ;
                """,
                """
                arquitectura RetoCacomixtle :
                  sinapsis peso tasa <- 0.05
                  sinapsis peso precision <- 0.88
                  sinapsis indice epoca <- 1
                  entrenar converger epoca <= 5 :
                    ajustar epoca <- epoca + 1
                  ;
                  evaluar precision >= 0.80
                  activar :
                    proyectar "Reto superado con precisión:", precision
                  ;
                  recalibrar precision >= 0.65 :
                    ajustar tasa <- tasa * 0.50
                    proyectar "Recalibrando tasa:", tasa
                  ;
                  descartar :
                    proyectar "Modelo rechazado:", precision
                  ;
                ;
                """
        );

        for (String snippet : snippets) {
            String payload = objectMapper.writeValueAsString(Map.of("code", snippet));
            mockMvc.perform(post("/api/comix/compile")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(payload))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true))
                    .andExpect(jsonPath("$.errors", empty()));
        }
    }

    @Test
    void validateEndpointAcceptsValidProgramWithoutExecutingPrints() throws Exception {
        String code = """
                arquitectura SoloValidacion :
                  sinapsis indice x <- 7
                  proyectar "No debe ejecutarse:", x
                ;
                """;
        String payload = objectMapper.writeValueAsString(Map.of("code", code));

        mockMvc.perform(post("/api/comix/validate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.errors", empty()))
                .andExpect(jsonPath("$.prints", empty()))
                .andExpect(jsonPath("$.tokenCount", greaterThan(5)));
    }

    @Test
    void rejectsBlankCodeWithBadRequestCompileResponse() throws Exception {
        String payload = objectMapper.writeValueAsString(Map.of("code", "   \n  "));

        mockMvc.perform(post("/api/comix/compile")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.errors[0].phase").value("PETICIÓN"));
    }

    @Test
    void rejectsMalformedJsonWithBadRequestCompileResponse() throws Exception {
        mockMvc.perform(post("/api/comix/compile")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{ \"code\": "))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.errors[0].phase").value("PETICIÓN"));
    }

    @Test
    void rejectsOversizedPayloadWithBadRequestCompileResponse() throws Exception {
        String huge = "a".repeat(50_005);
        String payload = objectMapper.writeValueAsString(Map.of("code", huge));

        mockMvc.perform(post("/api/comix/compile")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.errors[0].phase").value("PETICIÓN"));
    }
}

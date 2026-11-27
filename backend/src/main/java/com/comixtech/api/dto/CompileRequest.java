package com.comixtech.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CompileRequest(
        @NotBlank(message = "El código fuente .cmx no puede estar vacío.")
        @Size(max = 50000, message = "El código fuente supera el límite máximo permitido (50,000 caracteres).")
        String code,
        boolean includeTokens,
        boolean includeParseTree
) {
}

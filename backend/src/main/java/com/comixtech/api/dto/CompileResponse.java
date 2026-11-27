package com.comixtech.api.dto;

import java.util.List;
import java.util.Map;

public record CompileResponse(
        boolean success,
        long executionTimeMs,
        List<CompileError> errors,
        List<String> warnings,
        List<String> prints,
        List<String> trace,
        Map<String, Object> variables,
        String parseTree,
        List<TokenInfo> tokens,
        int tokenCount
) {
}

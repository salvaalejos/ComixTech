package com.comixtech.api.dto;

public record CompileError(
        String phase,
        int line,
        int column,
        String message
) {
}

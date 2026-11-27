package com.comixtech.api.dto;

public record TokenInfo(
        String text,
        String type,
        int line,
        int column
) {
}

package com.comixtech.api.exception;

import com.comixtech.api.dto.CompileError;
import com.comixtech.api.dto.CompileResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Collections;
import java.util.List;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<CompileResponse> handleUnreadableBody(HttpMessageNotReadableException ex) {
        List<CompileError> errors = List.of(
                new CompileError("PETICIÓN", 0, 0, "Cuerpo JSON inválido o ausente en la solicitud de compilación.")
        );

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new CompileResponse(
                false,
                0,
                errors,
                Collections.emptyList(),
                Collections.emptyList(),
                Collections.emptyList(),
                Collections.emptyMap(),
                null,
                Collections.emptyList(),
                0
        ));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<CompileResponse> handleValidation(MethodArgumentNotValidException ex) {
        List<CompileError> errors = ex.getBindingResult()
                .getFieldErrors()
                .stream()
                .map(err -> new CompileError("PETICIÓN", 0, 0, err.getDefaultMessage()))
                .toList();

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new CompileResponse(
                false,
                0,
                errors,
                Collections.emptyList(),
                Collections.emptyList(),
                Collections.emptyList(),
                Collections.emptyMap(),
                null,
                Collections.emptyList(),
                0
        ));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<CompileResponse> handleUnexpected(Exception ex) {
        List<CompileError> errors = List.of(
                new CompileError("SERVIDOR", 0, 0, "Error interno al procesar el código Comix.")
        );

        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(new CompileResponse(
                false,
                0,
                errors,
                Collections.emptyList(),
                Collections.emptyList(),
                Collections.emptyList(),
                Collections.emptyMap(),
                null,
                Collections.emptyList(),
                0
        ));
    }
}

package com.comixtech.api.controller;

import com.comixtech.api.dto.CompileRequest;
import com.comixtech.api.dto.CompileResponse;
import com.comixtech.api.service.ComixCompilerService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/comix")
public class ComixCompilerController {

    private final ComixCompilerService compilerService;

    public ComixCompilerController(ComixCompilerService compilerService) {
        this.compilerService = compilerService;
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", "UP");
        body.put("engine", "Comix ANTLR4 4.13.1 + ComixCustomVisitor");
        body.put("grammar", "Comix.g4");
        return ResponseEntity.ok(body);
    }

    @PostMapping("/compile")
    public ResponseEntity<CompileResponse> compile(@Valid @RequestBody CompileRequest request) {
        CompileResponse response = compilerService.compileAndRun(
                request.code(),
                request.includeTokens(),
                request.includeParseTree()
        );
        return ResponseEntity.ok(response);
    }

    @PostMapping("/validate")
    public ResponseEntity<CompileResponse> validate(@Valid @RequestBody CompileRequest request) {
        CompileResponse response = compilerService.validateOnly(request.code());
        return ResponseEntity.ok(response);
    }
}

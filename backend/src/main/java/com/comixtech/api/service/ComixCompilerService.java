package com.comixtech.api.service;

import com.comixtech.api.dto.CompileError;
import com.comixtech.api.dto.CompileResponse;
import com.comixtech.api.dto.TokenInfo;
import org.antlr.v4.runtime.BaseErrorListener;
import org.antlr.v4.runtime.CharStream;
import org.antlr.v4.runtime.CharStreams;
import org.antlr.v4.runtime.CommonTokenStream;
import org.antlr.v4.runtime.Lexer;
import org.antlr.v4.runtime.RecognitionException;
import org.antlr.v4.runtime.Recognizer;
import org.antlr.v4.runtime.Token;
import org.parser.ComixCustomVisitor;
import org.parser.ComixLexer;
import org.parser.ComixParser;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class ComixCompilerService {

    private static class ApiErrorCollector extends BaseErrorListener {
        private final List<CompileError> errors = new ArrayList<>();

        @Override
        public void syntaxError(
                Recognizer<?, ?> recognizer,
                Object offendingSymbol,
                int line,
                int charPositionInLine,
                String msg,
                RecognitionException e
        ) {
            String phase = (recognizer instanceof Lexer) ? "LÉXICO" : "SINTÁCTICO";
            errors.add(new CompileError(phase, line, charPositionInLine, msg));
        }

        public List<CompileError> getErrors() {
            return errors;
        }
    }

    public CompileResponse compileAndRun(String sourceCode, boolean includeTokens, boolean includeParseTree) {
        return analyze(sourceCode, true, includeTokens, includeParseTree);
    }

    public CompileResponse validateOnly(String sourceCode) {
        return analyze(sourceCode, false, false, false);
    }

    private CompileResponse analyze(
            String sourceCode,
            boolean executeVisitor,
            boolean includeTokens,
            boolean includeParseTree
    ) {
        long startNanos = System.nanoTime();

        // 1. Análisis Léxico (UTF-8 nativo en Java String para soportar 🐒 🐵 🍌)
        CharStream input = CharStreams.fromString(sourceCode);
        ComixLexer lexer = new ComixLexer(input);
        ApiErrorCollector errorCollector = new ApiErrorCollector();
        lexer.removeErrorListeners();
        lexer.addErrorListener(errorCollector);

        CommonTokenStream tokenStream = new CommonTokenStream(lexer);
        tokenStream.fill();

        List<TokenInfo> tokenInfos = new ArrayList<>();
        int nonEofCount = 0;
        for (Token token : tokenStream.getTokens()) {
            if (token.getType() == Token.EOF) continue;
            nonEofCount++;
            if (includeTokens) {
                String symbolic = ComixLexer.VOCABULARY.getSymbolicName(token.getType());
                tokenInfos.add(new TokenInfo(
                        token.getText(),
                        symbolic != null ? symbolic : String.valueOf(token.getType()),
                        token.getLine(),
                        token.getCharPositionInLine()
                ));
            }
        }

        // 2. Análisis Sintáctico
        ComixParser parser = new ComixParser(tokenStream);
        parser.removeErrorListeners();
        parser.addErrorListener(errorCollector);

        ComixParser.ProgramaContext tree = parser.programa();
        List<CompileError> errors = errorCollector.getErrors();

        if (!errors.isEmpty()) {
            long elapsedMs = Math.max(1, (System.nanoTime() - startNanos) / 1_000_000);
            return new CompileResponse(
                    false,
                    elapsedMs,
                    errors,
                    Collections.emptyList(),
                    Collections.emptyList(),
                    Collections.emptyList(),
                    Collections.emptyMap(),
                    null,
                    includeTokens ? tokenInfos : Collections.emptyList(),
                    nonEofCount
            );
        }

        String parseTreeText = includeParseTree ? tree.toStringTree(parser) : null;
        List<String> trace = new ArrayList<>();
        List<String> prints = new ArrayList<>();
        List<String> warnings = new ArrayList<>();
        Map<String, Object> variables = new LinkedHashMap<>();

        // 3. Ejecución del Visitor en modo thread-safe
        if (executeVisitor) {
            ComixCustomVisitor visitor = new ComixCustomVisitor(
                    trace::add,
                    prints::add,
                    warnings::add
            );
            try {
                visitor.visit(tree);
                variables.putAll(visitor.getMemoria());
            } catch (RuntimeException ex) {
                long elapsedMs = Math.max(1, (System.nanoTime() - startNanos) / 1_000_000);
                List<CompileError> runtimeErrors = new ArrayList<>();
                runtimeErrors.add(new CompileError(
                        "EJECUCIÓN",
                        0,
                        0,
                        ex.getMessage() != null ? ex.getMessage() : ex.getClass().getSimpleName()
                ));
                return new CompileResponse(
                        false,
                        elapsedMs,
                        runtimeErrors,
                        warnings,
                        prints,
                        trace,
                        variables,
                        parseTreeText,
                        includeTokens ? tokenInfos : Collections.emptyList(),
                        nonEofCount
                );
            }
        }

        long elapsedMs = Math.max(1, (System.nanoTime() - startNanos) / 1_000_000);
        return new CompileResponse(
                true,
                elapsedMs,
                Collections.emptyList(),
                warnings,
                prints,
                trace,
                variables,
                parseTreeText,
                includeTokens ? tokenInfos : Collections.emptyList(),
                nonEofCount
        );
    }
}

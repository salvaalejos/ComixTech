package org.parser;

import java.util.*;
import java.util.function.Consumer;

/**
 * ============================================================================
 * CLASE: ComixCustomVisitor (Intérprete Completo de Comix con ANTLR4)
 * ============================================================================
 * Esta clase implementa el patrón Visitor extendiendo de ComixBaseVisitor<Object>.
 * Funciona como el intérprete en tiempo de ejecución del lenguaje Comix.
 *
 * Soporta dos modos:
 * - Constructor por defecto: imprime trazas a System.out y advertencias a System.err
 *   (compatibilidad total con org.example.Main).
 * - Constructor con sinks (Consumer<String>): ejecución 100% thread-safe por petición
 *   HTTP para la API de Spring Boot.
 */
public class ComixCustomVisitor extends ComixBaseVisitor<Object> {

    // ============================================================
    // 1. TABLA DE SÍMBOLOS / MEMORIA DEL PROGRAMA Y SINKS DE SALIDA
    // ============================================================
    private final Map<String, Object> memoria = new LinkedHashMap<>();
    private final Consumer<String> traceSink;
    private final Consumer<String> printSink;
    private final Consumer<String> warnSink;

    public ComixCustomVisitor() {
        this(System.out::println, ignored -> {}, System.err::println);
    }

    public ComixCustomVisitor(
            Consumer<String> traceSink,
            Consumer<String> printSink,
            Consumer<String> warnSink
    ) {
        this.traceSink = (traceSink != null) ? traceSink : ignored -> {};
        this.printSink = (printSink != null) ? printSink : ignored -> {};
        this.warnSink = (warnSink != null) ? warnSink : ignored -> {};
    }

    public Map<String, Object> getMemoria() {
        return memoria;
    }

    private void emitTrace(String message) {
        traceSink.accept(message);
    }

    private void emitPrint(int linea, String content) {
        traceSink.accept(String.format("Linea %d: [PRINT] %s", linea, content));
        printSink.accept(content);
    }

    private void emitWarning(String message) {
        warnSink.accept(message);
    }

    // ============================================================
    // 2. RECORRIDO DEL PROGRAMA PRINCIPAL Y BLOQUES
    // ============================================================

    @Override
    public Object visitPrograma(ComixParser.ProgramaContext ctx) {
        int totalInstrucciones = (ctx.bloque() != null && ctx.bloque().instruccion() != null)
                ? ctx.bloque().instruccion().size()
                : 0;

        emitTrace("=== INICIANDO RECORRIDO CON CUSTOM VISITOR ===");
        emitTrace("-> Visitando programa con " + totalInstrucciones + " instruccion(es).");

        Object resultado = visit(ctx.bloque());

        emitTrace("=== ESTADO FINAL DE VARIABLES: " + memoria + " ===");

        return resultado;
    }

    @Override
    public Object visitBloque(ComixParser.BloqueContext ctx) {
        Object ultimoResultado = null;
        for (ComixParser.InstruccionContext inst : ctx.instruccion()) {
            ultimoResultado = visit(inst);
        }
        return ultimoResultado;
    }

    @Override
    public Object visitInstruccion(ComixParser.InstruccionContext ctx) {
        return visitChildren(ctx);
    }

    // ============================================================
    // 3. DECLARACIONES Y ASIGNACIONES (PUT EN MEMORIA)
    // ============================================================

    @Override
    public Object visitDeclaracionSinapsis(ComixParser.DeclaracionSinapsisContext ctx) {
        int linea = ctx.getStart().getLine();
        String tipo = ctx.tipoDato().getText();
        String id = ctx.ID().getText();

        Object valor;
        if (ctx.expresion() != null) {
            valor = visit(ctx.expresion());
        } else {
            valor = obtenerValorPorDefecto(tipo);
        }

        memoria.put(id, valor);
        emitTrace(String.format("Linea %d: [Declaración] %s %s = %s", linea, tipo, id, formatearValor(valor)));
        return valor;
    }

    @Override
    public Object visitAjusteSinapsis(ComixParser.AjusteSinapsisContext ctx) {
        int linea = ctx.getStart().getLine();
        String id = ctx.ID().getText();

        if (!memoria.containsKey(id)) {
            emitWarning(String.format(
                    "Advertencia en línea %d: Variable '%s' ajustada sin declaración previa 'sinapsis'.",
                    linea, id
            ));
        }

        Object valor = visit(ctx.expresion());
        memoria.put(id, valor);

        emitTrace(String.format("Linea %d: [Asignación] %s = %s", linea, id, formatearValor(valor)));
        return valor;
    }

    // ============================================================
    // 4. SENTENCIA DE IMPRESIÓN (PRINT) E INGESTA
    // ============================================================

    @Override
    public Object visitProyeccionSalida(ComixParser.ProyeccionSalidaContext ctx) {
        int linea = ctx.getStart().getLine();
        StringBuilder sb = new StringBuilder();

        for (int i = 0; i < ctx.expresion().size(); i++) {
            Object val = visit(ctx.expresion(i));
            sb.append(formatearValor(val));
            if (i < ctx.expresion().size() - 1) {
                sb.append(" ");
            }
        }

        emitPrint(linea, sb.toString());
        return null;
    }

    @Override
    public Object visitIngestaDatos(ComixParser.IngestaDatosContext ctx) {
        int linea = ctx.getStart().getLine();
        String destino = (ctx.ID() != null) ? ctx.ID().getText() : "desconocido";
        if (ctx.CANAL_INGESTA() != null) {
            emitTrace(String.format("Linea %d: [Ingesta] %s -> %s", linea, ctx.LIT_CORPUS().getText(), destino));
        } else {
            emitTrace(String.format("Linea %d: [Ingesta] %s", linea, destino));
        }
        return null;
    }

    // ============================================================
    // 5. CONTROL DE FLUJO: IF / ELSE IF / ELSE Y BUCLES
    // ============================================================

    @Override
    public Object visitDecisionEvaluar(ComixParser.DecisionEvaluarContext ctx) {
        int linea = ctx.getStart().getLine();

        Object condIf = visit(ctx.expresion(0));
        if (aBooleano(condIf)) {
            emitTrace(String.format("Linea %d: [IF] Condición verdadera -> ejecutando rama principal", linea));
            return visit(ctx.bloque(0));
        }

        if (ctx.expresion().size() > 1 && ctx.bloque().size() > 1) {
            Object condElseIf = visit(ctx.expresion(1));
            if (aBooleano(condElseIf)) {
                emitTrace(String.format("Linea %d: [ELSE IF] Condición verdadera -> ejecutando rama alterna", linea));
                return visit(ctx.bloque(1));
            }
        }

        if (ctx.bloque().size() > 2) {
            emitTrace(String.format("Linea %d: [ELSE] Ninguna condición previa se cumplió -> ejecutando rama por defecto", linea));
            return visit(ctx.bloque(2));
        }

        return null;
    }

    @Override
    public Object visitCicloEntrenar(ComixParser.CicloEntrenarContext ctx) {
        int linea = ctx.getStart().getLine();
        int limiteSeguridad = 1000;
        int iteracion = 0;

        emitTrace(String.format("Linea %d: [Bucle] Iniciando ejecución del ciclo", linea));
        while (aBooleano(visit(ctx.expresion())) && iteracion < limiteSeguridad) {
            visit(ctx.bloque());
            iteracion++;
        }
        if (iteracion >= limiteSeguridad) {
            emitWarning(String.format(
                    "Advertencia en línea %d: el ciclo entrenar converger alcanzó el límite de seguridad (%d iteraciones).",
                    linea, limiteSeguridad
            ));
        }
        return null;
    }

    // ============================================================
    // 6. EVALUACIÓN DE EXPRESIONES ARITMÉTICAS Y LÓGICAS
    // ============================================================

    @Override
    public Object visitExpresion(ComixParser.ExpresionContext ctx) {
        return visit(ctx.exprDisyuncion());
    }

    @Override
    public Object visitExprDisyuncion(ComixParser.ExprDisyuncionContext ctx) {
        Object result = visit(ctx.exprConjuncion(0));
        for (int i = 1; i < ctx.exprConjuncion().size(); i++) {
            boolean b1 = aBooleano(result);
            boolean b2 = aBooleano(visit(ctx.exprConjuncion(i)));
            result = b1 || b2;
        }
        return result;
    }

    @Override
    public Object visitExprConjuncion(ComixParser.ExprConjuncionContext ctx) {
        Object result = visit(ctx.exprIgualdad(0));
        for (int i = 1; i < ctx.exprIgualdad().size(); i++) {
            boolean b1 = aBooleano(result);
            boolean b2 = aBooleano(visit(ctx.exprIgualdad(i)));
            result = b1 && b2;
        }
        return result;
    }

    @Override
    public Object visitExprIgualdad(ComixParser.ExprIgualdadContext ctx) {
        Object result = visit(ctx.exprRelacional(0));
        for (int i = 1; i < ctx.exprRelacional().size(); i++) {
            String operador = ctx.getChild(i * 2 - 1).getText();
            Object sig = visit(ctx.exprRelacional(i));
            if (operador.equals("==")) {
                result = Objects.equals(result, sig);
            } else if (operador.equals("!=")) {
                result = !Objects.equals(result, sig);
            }
        }
        return result;
    }

    @Override
    public Object visitExprRelacional(ComixParser.ExprRelacionalContext ctx) {
        Object result = visit(ctx.exprTuberia(0));
        for (int i = 1; i < ctx.exprTuberia().size(); i++) {
            String operador = ctx.getChild(i * 2 - 1).getText();
            Object sig = visit(ctx.exprTuberia(i));

            double v1 = aNumero(result);
            double v2 = aNumero(sig);

            switch (operador) {
                case ">":
                    result = v1 > v2;
                    break;
                case "<":
                    result = v1 < v2;
                    break;
                case ">=":
                    result = v1 >= v2;
                    break;
                case "<=":
                    result = v1 <= v2;
                    break;
            }
        }
        return result;
    }

    @Override
    public Object visitExprTuberia(ComixParser.ExprTuberiaContext ctx) {
        Object result = visit(ctx.exprAditiva(0));
        for (int i = 1; i < ctx.exprAditiva().size(); i++) {
            result = visit(ctx.exprAditiva(i));
        }
        return result;
    }

    @Override
    public Object visitExprAditiva(ComixParser.ExprAditivaContext ctx) {
        Object result = visit(ctx.exprMultiplicativa(0));
        for (int i = 1; i < ctx.exprMultiplicativa().size(); i++) {
            String operador = ctx.getChild(i * 2 - 1).getText();
            Object sig = visit(ctx.exprMultiplicativa(i));

            if (operador.equals("+")) {
                result = sumar(result, sig);
            } else if (operador.equals("-")) {
                result = restar(result, sig);
            }
        }
        return result;
    }

    @Override
    public Object visitExprMultiplicativa(ComixParser.ExprMultiplicativaContext ctx) {
        int linea = ctx.getStart().getLine();
        Object result = visit(ctx.exprMatricial(0));
        for (int i = 1; i < ctx.exprMatricial().size(); i++) {
            String operador = ctx.getChild(i * 2 - 1).getText();
            Object sig = visit(ctx.exprMatricial(i));

            if (operador.equals("*")) {
                result = multiplicar(result, sig);
            } else if (operador.equals("/")) {
                result = dividir(result, sig, linea);
            } else if (operador.equals("%")) {
                result = modulo(result, sig, linea);
            }
        }
        return result;
    }

    @Override
    public Object visitExprMatricial(ComixParser.ExprMatricialContext ctx) {
        Object result = visit(ctx.exprPotencia(0));
        for (int i = 1; i < ctx.exprPotencia().size(); i++) {
            result = multiplicar(result, visit(ctx.exprPotencia(i)));
        }
        return result;
    }

    @Override
    public Object visitExprPotencia(ComixParser.ExprPotenciaContext ctx) {
        Object base = visit(ctx.exprUnaria());
        if (ctx.POTENCIA() != null) {
            Object exponente = visit(ctx.exprPotencia());
            double b = aNumero(base);
            double exp = aNumero(exponente);
            double res = Math.pow(b, exp);
            if (base instanceof Integer && exponente instanceof Integer && exp >= 0) {
                return (int) res;
            }
            return res;
        }
        return base;
    }

    @Override
    public Object visitExprUnaria(ComixParser.ExprUnariaContext ctx) {
        if (ctx.exprPrimaria() != null) {
            return visit(ctx.exprPrimaria());
        }
        Object val = visit(ctx.exprUnaria());
        if (ctx.RESTA() != null) {
            if (val instanceof Integer) return -((Integer) val);
            return -aNumero(val);
        } else if (ctx.INHIBICION() != null) {
            return !aBooleano(val);
        }
        return val;
    }

    @Override
    public Object visitExprPrimaria(ComixParser.ExprPrimariaContext ctx) {
        if (ctx.expresion() != null) {
            return visit(ctx.expresion());
        } else if (ctx.LIT_INDICE() != null) {
            return Integer.parseInt(ctx.LIT_INDICE().getText());
        } else if (ctx.LIT_PESO() != null) {
            return Double.parseDouble(ctx.LIT_PESO().getText());
        } else if (ctx.LIT_CORPUS() != null) {
            String texto = ctx.LIT_CORPUS().getText();
            if (texto.startsWith("\"") && texto.endsWith("\"") && texto.length() >= 2) {
                texto = texto.substring(1, texto.length() - 1);
            }
            return texto;
        } else if (ctx.literalPulso() != null) {
            return visit(ctx.literalPulso());
        } else if (ctx.tensorLiteral() != null) {
            return visit(ctx.tensorLiteral());
        } else if (ctx.ID() != null) {
            String id = ctx.ID().getText();
            int linea = ctx.getStart().getLine();

            if (memoria.containsKey(id)) {
                return memoria.get(id);
            } else {
                emitWarning(String.format(
                        "Advertencia en línea %d: Variable '%s' no encontrada en memoria. Usando valor 0.",
                        linea, id
                ));
                return 0;
            }
        }
        return 0;
    }

    @Override
    public Object visitLiteralPulso(ComixParser.LiteralPulsoContext ctx) {
        return ctx.ACTIVO() != null;
    }

    @Override
    public Object visitTensorLiteral(ComixParser.TensorLiteralContext ctx) {
        List<Object> elementos = new ArrayList<>();
        for (ComixParser.ExpresionContext expr : ctx.expresion()) {
            elementos.add(visit(expr));
        }
        return elementos;
    }

    // ============================================================
    // 7. MÉTODOS AUXILIARES ARITMÉTICOS Y TIPOS
    // ============================================================

    private Object obtenerValorPorDefecto(String tipo) {
        String t = tipo.toLowerCase();
        if (t.contains("indice") || t.contains("int")) {
            return 0;
        } else if (t.contains("peso") || t.contains("float") || t.contains("double")) {
            return 0.0;
        } else if (t.contains("pulso") || t.contains("bool")) {
            return false;
        } else if (t.contains("corpus") || t.contains("str")) {
            return "";
        } else if (t.contains("tensor")) {
            return new ArrayList<>();
        }
        return 0;
    }

    private Object sumar(Object a, Object b) {
        if (a instanceof String || b instanceof String) {
            return formatearValor(a) + formatearValor(b);
        }
        if (a instanceof Integer && b instanceof Integer) {
            return (Integer) a + (Integer) b;
        }
        return aNumero(a) + aNumero(b);
    }

    private Object restar(Object a, Object b) {
        if (a instanceof Integer && b instanceof Integer) {
            return (Integer) a - (Integer) b;
        }
        return aNumero(a) - aNumero(b);
    }

    private Object multiplicar(Object a, Object b) {
        if (a instanceof Integer && b instanceof Integer) {
            return (Integer) a * (Integer) b;
        }
        return aNumero(a) * aNumero(b);
    }

    private Object dividir(Object a, Object b, int linea) {
        double divisor = aNumero(b);
        if (divisor == 0.0) {
            emitWarning(String.format(
                    "Error en ejecución (línea %d): División entre cero (/ detectado). Se retorna 0.",
                    linea
            ));
            return (a instanceof Integer && b instanceof Integer) ? 0 : 0.0;
        }
        if (a instanceof Integer && b instanceof Integer && ((Integer) a) % ((Integer) b) == 0) {
            return ((Integer) a) / ((Integer) b);
        }
        return aNumero(a) / divisor;
    }

    private Object modulo(Object a, Object b, int linea) {
        int div = (int) aNumero(b);
        if (div == 0) {
            emitWarning(String.format(
                    "Error en ejecución (línea %d): Módulo entre cero (%% detectado). Se retorna 0.",
                    linea
            ));
            return 0;
        }
        return ((int) aNumero(a)) % div;
    }

    private double aNumero(Object obj) {
        if (obj instanceof Number) {
            return ((Number) obj).doubleValue();
        } else if (obj instanceof Boolean) {
            return ((Boolean) obj) ? 1.0 : 0.0;
        }
        return 0.0;
    }

    private boolean aBooleano(Object obj) {
        if (obj instanceof Boolean) {
            return (Boolean) obj;
        } else if (obj instanceof Number) {
            return ((Number) obj).doubleValue() != 0.0;
        }
        return obj != null;
    }

    private String formatearValor(Object val) {
        if (val == null) return "nulo";
        if (val instanceof Boolean) {
            return ((Boolean) val) ? "true" : "false";
        }
        return String.valueOf(val);
    }
}

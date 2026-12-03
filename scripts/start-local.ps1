<#
.SYNOPSIS
    Arranca el entorno local completo de ComixTech:
    - Backend Spring Boot + ANTLR4 en http://localhost:8080
    - Frontend React + Vite en http://localhost:5173
#>

$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent $PSScriptRoot
$backendDir = Join-Path $repoRoot 'backend'
$frontendDir = Join-Path $repoRoot 'frontend'

Write-Host '============================================================' -ForegroundColor DarkYellow
Write-Host '  ComixTech (.cmx) - Arranque de Entorno Local Completo' -ForegroundColor Yellow
Write-Host '============================================================' -ForegroundColor DarkYellow

# 1. Verificar Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Error 'No se encontró Node.js en el PATH. Instala Node.js 20+ para ejecutar el frontend.'
}

# 2. Verificar Java
if (-not (Get-Command java -ErrorAction SilentlyContinue)) {
    Write-Error 'No se encontró Java en el PATH. Instala JDK 17+ o arranca el backend desde IntelliJ IDEA.'
}

# 3. Localizar Maven (PATH o Maven integrado de IntelliJ IDEA)
$mvnCmd = $null
$globalMvn = Get-Command mvn -ErrorAction SilentlyContinue
if ($globalMvn) {
    $mvnCmd = $globalMvn.Source
} else {
    $ideaMvn = Get-ChildItem -Path 'C:\Program Files\JetBrains' -Filter 'mvn.cmd' -Recurse -ErrorAction SilentlyContinue |
        Select-Object -First 1 -ExpandProperty FullName
    if ($ideaMvn) {
        $mvnCmd = $ideaMvn
    }
}

if (-not $mvnCmd) {
    Write-Warning 'No se encontró mvn en PATH ni en IntelliJ IDEA. Inicia ComixApiApplication desde IntelliJ.'
} else {
    Write-Host "[1/2] Iniciando API Spring Boot (:8080) usando: $mvnCmd" -ForegroundColor Cyan
    $backendCommand = "Set-Location '$backendDir'; & '$mvnCmd' spring-boot:run"
    Start-Process powershell -ArgumentList '-NoExit', '-Command', $backendCommand
}

# 4. Instalar dependencias del frontend si falta node_modules
if (-not (Test-Path (Join-Path $frontendDir 'node_modules'))) {
    Write-Host '[Frontend] Instalando dependencias npm...' -ForegroundColor Cyan
    npm --prefix $frontendDir install
}

Write-Host '[2/2] Iniciando Frontend Vite (:5173)...' -ForegroundColor Cyan
$frontendCommand = "Set-Location '$frontendDir'; npm run dev -- --port 5173"
Start-Process powershell -ArgumentList '-NoExit', '-Command', $frontendCommand

Write-Host ''
Write-Host 'Servicios iniciándose en ventanas separadas:' -ForegroundColor Green
Write-Host '  • Sitio Web / Playground : http://localhost:5173/comix' -ForegroundColor White
Write-Host '  • Health Check API Java  : http://localhost:8080/api/comix/health' -ForegroundColor White
Write-Host ''
Write-Host 'Consejo: espera unos segundos hasta ver el indicador verde' -ForegroundColor Gray
Write-Host '"Compilador ANTLR4 Conectado · Spring Boot" en el Playground.' -ForegroundColor Gray

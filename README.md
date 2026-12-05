<div align="center">

<br />

<img src="./frontend/public/logo%20blanco%20horizontal%20comix.png" alt="ComixTech — Software Development" width="460" />

<br /><br />

<img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=600&size=18&duration=3200&pause=1100&color=FFF&center=true&vCenter=true&width=720&lines=Software+e+Inteligencia+Artificial+desde+Michoac%C3%A1n%2C+M%C3%A9xico;Inspirados+en+el+cacomixtle+(Bassariscus+astutus);Creadores+de+Comix+(.cmx)+%E2%80%94+DSL+para+Machine+Learning;Visi%C3%B3n+artificial%2C+compiladores+e+ingenier%C3%ADa+ligera" alt="ComixTech Typing Animation" />

<br />

[![React](https://img.shields.io/badge/React-18-0F1A30?style=for-the-badge&logo=react&logoColor=F5A623)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-0F1A30?style=for-the-badge&logo=vite&logoColor=F5A623)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-0F1A30?style=for-the-badge&logo=tailwindcss&logoColor=F5A623)](https://tailwindcss.com/)
[![Java](https://img.shields.io/badge/Java-17-0F1A30?style=for-the-badge&logo=openjdk&logoColor=E61E2A)](https://adoptium.net/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.4-0F1A30?style=for-the-badge&logo=springboot&logoColor=E61E2A)](https://spring.io/projects/spring-boot)
[![ANTLR4](https://img.shields.io/badge/ANTLR-4.13.1-E61E2A?style=for-the-badge&logo=antlr&logoColor=FFFFFF)](https://www.antlr.org/)
[![Vercel Ready](https://img.shields.io/badge/Vercel-Ready-0F1A30?style=for-the-badge&logo=vercel&logoColor=FFFFFF)](https://vercel.com/)

<p>
  <strong>Software ágil, compiladores propios e inteligencia artificial aplicada.</strong><br />
  <sub>Michoacán, México</sub><br/>
  <strong>Mariana Sofia Meneses Díaz · Salvador Alejos Soria</strong>
</p>

<p>
  <a href="#-propósito-e-identidad">Propósito</a> ·
  <a href="#-proyectos-de-comixtech">Proyectos</a> ·
  <a href="#-lenguaje-comix-cmx">Comix (.cmx)</a> ·
  <a href="#-arquitectura-del-sistema">Arquitectura</a> ·
  <a href="#-ejecución-local">Ejecución Local</a> ·
  <a href="#-despliegue-vercel--backend">Despliegue</a> ·
  <a href="#-equipo">Equipo</a>
</p>

</div>

---

## 📑 Índice

- [📑 Índice](#-índice)
- [🎯 Propósito e Identidad](#-propósito-e-identidad)
  - [¿Por qué *ComixTech*?](#por-qué-comixtech)
- [🚀 Proyectos de ComixTech](#-proyectos-de-comixtech)
- [🧬 Lenguaje Comix (`.cmx`)](#-lenguaje-comix-cmx)
- [🏗️ Arquitectura del Sistema](#️-arquitectura-del-sistema)
  - [Aspectos clave de la web oficial](#aspectos-clave-de-la-web-oficial)
- [🔌 API del Compilador (`/api/comix`)](#-api-del-compilador-apicomix)
- [📂 Estructura del Repositorio](#-estructura-del-repositorio)
- [💻 Ejecución Local](#-ejecución-local)
  - [1. Frontend (Vite en `:5173`)](#1-frontend-vite-en-5173)
  - [2. Backend (Spring Boot en `:8080`)](#2-backend-spring-boot-en-8080)
- [☁️ Despliegue (Vercel + Backend)](#️-despliegue-vercel--backend)
  - [Frontend en Vercel (listo para demo inmediata)](#frontend-en-vercel-listo-para-demo-inmediata)
  - [Conectar el Backend en Producción (cuando se despliegue en Render / Railway)](#conectar-el-backend-en-producción-cuando-se-despliegue-en-render--railway)
- [👥 Equipo](#-equipo)

---

## 🎯 Propósito e Identidad

**ComixTech** es una iniciativa de desarrollo de software e inteligencia artificial nacida en **Michoacán, México**. Nuestro propósito es construir herramientas de ingeniería precisas, ligeras y con identidad propia, evitando el exceso de capas innecesarias y acercando la matemática de la IA a productos reales.

### ¿Por qué *ComixTech*?
Nuestro nombre es un juego de palabras inspirado en el **cacomixtle** (*Bassariscus astutus*), mamífero nocturno endémico de Michoacán reconocido por tres rasgos que definen nuestra filosofía técnica:

| Rasgo del cacomixtle | Traducción en ComixTech |
| :--- | :--- |
| **Agilidad sensorial** | Software rápido, limpio y capaz de interpretar datos complejos sin sobrecarga. |
| **Precisión en terreno difícil** | Ingeniería rigurosa: compiladores, gramáticas formales y modelos auditables. |
| **Adaptabilidad** | Sistemas y modelos inteligentes que recalibran y evolucionan frente al entorno. |

---

## 🚀 Proyectos de ComixTech

| # | Proyecto | Área | Estado | Enlace |
| :---: | :--- | :--- | :---: | :--- |
| **01** | **Comix (`.cmx`)** | Lenguaje DSL para Machine Learning + IDE Web + Tutorial Interactivo | ![Activo](https://img.shields.io/badge/En_desarrollo-0F1A30?style=flat-square) | Incluido en este repo (`/comix`) |
| **02** | **Modelo de Humedad y Fisuras con Drones** | Visión artificial en tiempo real para detección de patologías estructurales | ![GitHub](https://img.shields.io/badge/GitHub-E61E2A?style=flat-square&logo=github&logoColor=white) | [salvaalejos/modelo-humedad-fisuras](https://github.com/salvaalejos/modelo-humedad-fisuras) |
| **03** | **Comix CLI & Language Server** | Compilador nativo y diagnóstico para editores basado en `Comix.g4` | ![Próximamente](https://img.shields.io/badge/Próximamente-F5A623?style=flat-square) | En arquitectura |
| **04** | **Telemetría Autónoma de Campo** | Edge AI de baja latencia y bajo consumo | ![Próximamente](https://img.shields.io/badge/Próximamente-F5A623?style=flat-square) | En investigación |
| **05** | **Automatización Inteligente** | Software aplicado con IA auditable para operaciones técnicas | ![Próximamente](https://img.shields.io/badge/Próximamente-F5A623?style=flat-square) | En diseño |

---

## 🧬 Lenguaje Comix (`.cmx`)

**Comix** nace para eliminar la distancia entre las matemáticas de Machine Learning y el código real, sustituyendo estructuras imperativas genéricas (`if`, `while`, `int`, `float`) por primitivas inspiradas en una red neuronal y el sistema nervioso del cacomixtle.

- **5 tipos nativos:** `indice`, `peso`, `tensor`, `corpus`, `pulso` (`activo` / `inactivo`).
- **Memoria explícita:** `sinapsis <tipo> <id> <- <expr>` para declarar y `ajustar <id> <- <expr>` para recalibrar.
- **Operadores de dominio ML:** `<-` (enlace), `->` (canal de ingesta), `~>` (tubería forward pass), `@` (producto matricial).
- **Control de flujo propio:** ciclo `entrenar converger` y condicional obligatorio de 3 caminos (`evaluar` → `activar` / `recalibrar` / `descartar`).
- **Delimitación limpia:** bloques abiertos con `:` y cerrados exclusivamente con `;` (sin `;` en instrucciones simples).
- **Identidad Unicode (`Comix.g4`):** agrupación de expresiones con `🐒 ... 🐵` y comentarios con `🍌` (una línea o bloque multilínea).

```text
🍌 Ejemplo real compatible con Comix.g4 (ANTLR 4.13.1)
arquitectura InstintoComix :
  sinapsis corpus modelo <- "Cacomixtle-v1"
  sinapsis peso error <- 0.42
  sinapsis indice epoca <- 1

  entrenar converger 🐒epoca <= 20 && error > 0.10🐵 :
    ajustar error <- error - 🐒error * 0.08🐵
    ajustar epoca <- epoca + 1
  ;

  proyectar "Convergencia lograda en:", modelo, error
;
```

> 📄 Consulta la especificación formal completa en [`documentation/Especificacion_Lenguaje_Comix_Fase1_Fase2.pdf`](./documentation/Especificacion_Lenguaje_Comix_Fase1_Fase2.pdf).

---

## 🏗️ Arquitectura del Sistema

```mermaid
flowchart LR
  subgraph FE["Frontend · React 18 + Vite 6 + Tailwind CSS"]
    R["Router Multipágina SPA\n/ · /comix · /proyectos · /contacto"]
    PG["Playground & Tutorial (6 misiones)\nResaltador .cmx + Barra 🐒 🐵 🍌"]
    LOC["Modo Demo Frontend\nValidador y simulador local"]
  end

  subgraph BE["Backend · Java 17 + Spring Boot 3.4"]
    API["REST Controller\n/api/comix/health · compile · validate"]
    ANTLR["ComixLexer + ComixParser\n(ANTLR 4.13.1 · Comix.g4)"]
    VIS["ComixCustomVisitor\nIntérprete thread-safe"]
  end

  R --> PG
  PG -->|"POST /api/comix/compile"| API
  API --> ANTLR --> VIS --> API
  PG -.->|"Fallback automático si no hay backend"| LOC
```

### Aspectos clave de la web oficial
- **Multipágina fluida:** `/` (Inicio), `/comix` (Playground, Tutorial Interactivo de 6 misiones con progreso en `localStorage`, Documentación y Origen), `/proyectos` y `/contacto`.
- **Editor `.cmx` completo:** importación y exportación de archivos `.cmx` en UTF-8 (botón y Drag & Drop con normalización CRLF), selector curado de ejemplos (oficiales, misiones 01–06 y casos de error), integración directa desde Inicio, Tutorial y Documentación, botón de validación rápida (`POST /api/comix/validate`), atajo `Ctrl+Enter`, resaltado de líneas con error y salto clicable desde consola.
- **Sistema visual *Tinta sobre Papel Técnico + Swiss Grid*:** `#F6F5F0` / `#ECEAE2` / `#0F1A30` / `#0B1221` con acentos quirúrgicos `#E61E2A` y `#F5A623`, retícula `1px` y tipografía `Space Grotesk` + `Inter` + `JetBrains Mono`.
- **Estándares web modernos:** Navbar fijo con `ResizeObserver` + `popover="auto"`, barra de progreso ligada a `animation-timeline: scroll()`, pestañas con `focusgroup` + `hidden="until-found"` + subrayado con CSS Anchor Positioning, barra de herramientas semántica (`role="toolbar"`), `CSS Subgrid`, `@container` queries, tabla comparativa apilable `<600px`, `<progress>` nativo y formulario con validación post-interacción (`:user-invalid` + sincronización ARIA).

---

## 🔌 API del Compilador (`/api/comix`)

| Método | Endpoint | Propósito |
| :--- | :--- | :--- |
| `GET` | `/api/comix/health` | Verifica estado del servidor y motor ANTLR4. |
| `POST` | `/api/comix/compile` | Compila y ejecuta `.cmx` con `ComixLexer`, `ComixParser` y `ComixCustomVisitor`. Devuelve `prints`, `trace`, `variables`, `warnings`, `errors`, `parseTree` y `tokens`. |
| `POST` | `/api/comix/validate` | Validación léxica y sintáctica rápida sin ejecutar el intérprete. |

<details>
<summary><strong>Ver ejemplo de Request / Response JSON</strong></summary>

**Request (`POST /api/comix/compile`):**
```json
{
  "code": "arquitectura Demo :\n  sinapsis indice x <- 10 + 5 * 2\n  proyectar \"Resultado:\", x\n;",
  "includeTokens": true,
  "includeParseTree": true
}
```

**Response (`200 OK`):**
```json
{
  "success": true,
  "executionTimeMs": 4,
  "errors": [],
  "warnings": [],
  "prints": ["Resultado: 20"],
  "trace": [
    "=== INICIANDO RECORRIDO CON CUSTOM VISITOR ===",
    "Linea 2: [Declaración] indice x = 20",
    "Linea 3: [PRINT] Resultado: 20"
  ],
  "variables": { "x": 20 },
  "parseTree": "(programa arquitectura Demo (bloque : ... ; ) <EOF>)",
  "tokenCount": 14
}
```
</details>

---

## 📂 Estructura del Repositorio

<details>
<summary><strong>Desplegar árbol de directorios completo</strong></summary>

```text
ComixTech/
├── frontend/                          # Web oficial + Playground + Tutorial Interactivo
│   ├── vercel.json                    # Configuración SPA rewrites y caché para Vercel
│   ├── .env.example                   # Plantilla de variable VITE_API_BASE_URL
│   ├── public/
│   │   ├── logo.png                   # Emblema completo de ComixTech
│   │   └── logo horizontal comix.png  # Logo horizontal (Navbar y Footer)
│   └── src/
│       ├── pages/                     # HomePage, ComixPage, ProjectsPage, ContactPage
│       ├── components/                # Navbar, Footer, BrandMark
│       │   └── comix/                 # ComixPlayground, ComixTutorial, ComixDocs, ComixOrigin
│       ├── services/                  # comixApi.js (cliente HTTP con fallback automático)
│       ├── data/                      # comixData.js (ejemplos, docs, 6 misiones, proyectos)
│       ├── styles/                    # modern-web.css
│       └── utils/                     # comixHighlight.jsx, comixValidator.js, modernEnhancements.js
├── backend/                           # API REST Spring Boot 3.4 + ANTLR 4.13.1
│   ├── pom.xml                        # Dependencias Maven (Java 17, Spring Boot, ANTLR4, JUnit 5)
│   └── src/
│       ├── main/
│       │   ├── java/com/comixtech/api/# Controller, Service, DTOs, CorsConfig, ExceptionHandler
│       │   ├── java/org/parser/       # Comix.g4, ComixLexer, ComixParser, ComixCustomVisitor
│       │   ├── java/org/example/      # Main.java (CLI y exportación de árboles)
│       │   ├── resources/             # application.properties
│       │   └── test/resources/        # Suite de archivos .cmx válidos e inválidos
│       └── test/java/com/comixtech/api/ # Pruebas JUnit 5 + MockMvc
├── documentation/
│   └── Especificacion_Lenguaje_Comix_Fase1_Fase2.pdf
└── README.md
```
</details>

---

## 💻 Ejecución Local

Requisitos: **Node.js 20+**, **Java 17+** y **Maven 3** (o IntelliJ IDEA).

### Arranque rápido en Windows (Backend + Frontend)
```powershell
.\scripts\start-local.ps1
```

### 1. Frontend (Vite en `:5173`)
```bash
cd frontend
npm install
npm test            # Ejecuta pruebas unitarias (validador, ejemplos y archivos .cmx)
npm run dev
```

### 2. Backend (Spring Boot en `:8080`)
```bash
cd backend
mvn test            # Ejecuta la suite JUnit 5 + MockMvc (16 pruebas)
mvn spring-boot:run # Inicia la API del compilador en http://localhost:8080
```
*(Si usas IntelliJ IDEA, abre `backend/pom.xml` como proyecto Maven y ejecuta `ComixApiApplication`.)*

> 🎬 Para la presentación del proyecto consulta la guía completa en [`documentation/GUIA_DEMO_FINAL.md`](./documentation/GUIA_DEMO_FINAL.md).

---

## ☁️ Despliegue (Vercel + Backend)

### Frontend en Vercel (listo para demo inmediata)
1. Importa este repositorio en [Vercel](https://vercel.com).
2. Configura **Root Directory** = `frontend` (`vercel.json` ya resuelve las rutas SPA y el build de Vite).
3. Sin backend configurado, la web opera automáticamente en **Modo Demo Frontend** (con simulador local funcional en Playground y Tutorial).

### Conectar el Backend en Producción (cuando se despliegue en Render / Railway)
1. Configura CORS en el backend mediante variable de entorno:
   ```env
   COMIX_CORS_ALLOWED_ORIGINS=https://tu-sitio.vercel.app
   ```
2. Agrega en **Vercel → Settings → Environment Variables**:
   ```env
   VITE_API_BASE_URL=https://tu-backend.onrender.com/api/comix
   ```
3. Haz **Redeploy** en Vercel y el compilador ANTLR4 quedará activo en producción sin modificar código.

---

## 👥 Equipo

| Miembro | Enfoque | Ubicación |
| :--- | :--- | :--- |
| **Salvador Alejos** | Desarrollo de Software & IA | Michoacán, México |
| **Mariana Meneses** | Desarrollo de Software & IA | Michoacán, México |

---

<div align="center">
  <sub>Hecho con rigor e identidad desde Michoacán, México · <strong>ComixTech</strong></sub>
</div>

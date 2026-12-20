# InkPilot

> **The teacher teaches. AI assists.**

**InkPilot** is an AI-powered Smart Whiteboard Assistant built to support educators during live classroom lectures. Powered by **Excalidraw** as its infinite whiteboard canvas, InkPilot adds a modular, teacher-first AI assistance layer that automates repetitive writing, calculation, and diagramming tasks while keeping educators in complete control of the lesson.

---

## Why InkPilot?

During a lecture, teachers spend valuable instructional time on mechanical, repetitive work—performing lengthy matrix or algebraic calculations, repeatedly drawing clean diagrams, writing standard textbook definitions, correcting rough geometric shapes, or leaving the board to search the web for educational visuals.

Most AI tools try to automate teaching or live in separate applications that break classroom flow. **InkPilot takes the opposite approach:** it integrates directly around the digital whiteboard as a quiet teaching companion. Every AI suggestion is **context-aware, optional, and requires explicit teacher approval** before anything is placed onto the board.

---

## Project Goals

### Primary Goal
Develop an AI-assisted digital whiteboard that helps educators reduce repetitive classroom work while preserving complete authority over the teaching process.

### Version 1 Objectives
1. **Intelligent Whiteboard Assistance** — Understand handwritten text, mathematical expressions, shapes, and symbols on the canvas to offer timely, context-aware help.
2. **Improve Teaching Efficiency** — Minimize time spent on repetitive tasks such as lengthy calculations, diagram creation, image lookup, standard definitions, and neatening rough sketches.
3. **Preserve Teacher Control** — Enforce a strict human-in-the-loop workflow where every AI suggestion must be explicitly approved by the teacher before insertion.
4. **Natural Classroom Experience** — Keep the UI lightweight and intuitive so it feels like a seamless extension of a traditional whiteboard with zero unnecessary interruptions.
5. **Build a Modular Foundation** — Keep the whiteboard engine (Excalidraw), frontend AI shell, backend APIs, and AI services cleanly decoupled so future features (voice, transcription, collaboration, multilingual OCR) can be added without architectural rewrites.

### Version 1 Success Criteria
Version 1 is complete when InkPilot reliably supports:
- Handwritten English text and mathematical expression recognition
- Accurate basic geometric shape detection and refinement
- Context-aware AI suggestions driven by the lecture's **Subject** and **Topic**
- Approval-gated computation assistance for repetitive math operations
- Clean educational diagram generation, sketch beautification, and in-board image search
- Full lecture export (PDF, PNG, whiteboard session, and recognized text)
- Smooth, responsive canvas performance throughout a live teaching session

> For full scope boundaries (what is intentionally **in scope** vs. **out of scope** for Version 1), see [Scope.md](docs/00_Project_Vision/Scope.md) and [Goals.md](docs/00_Project_Vision/Goals.md).

---

## How It Works: Excalidraw as the Whiteboard Window

InkPilot does **not** reinvent a drawing canvas from scratch. Instead, it embeds **Excalidraw** (`@excalidraw/excalidraw`) as the frontend whiteboard window and builds an educational AI layer around its public APIs—without modifying Excalidraw's source code.

```mermaid
flowchart LR
    Teacher["Teacher (Stylus / Mouse)"] --> Window["Excalidraw Whiteboard Window<br/>(Canvas, Drawing, Shapes, Pan/Zoom)"]
    Window <-->|"Public Props & Imperative API<br/>(onChange, updateScene, addFiles)"| Shell["InkPilot Frontend Shell<br/>(Session Context, AI Sidebar, Approval Gate)"]
    Shell <-->|"REST API"| Backend["FastAPI Backend<br/>(Session, Export & AI Orchestration)"]
    Backend <--> AI["AI Services<br/>(OCR, Vision, LLMs, Math Engine)"]
    Backend <--> DB[("PostgreSQL<br/>(Planned)")]
```

### Separation of Responsibilities

| Layer | Responsibilities |
| :--- | :--- |
| **Excalidraw (Whiteboard Window)** | Infinite canvas, freehand ink, shape & text editing, object selection, pan & zoom, undo/redo, native import/export. |
| **InkPilot Frontend Shell** | Session setup (Subject & Topic), stroke/region observation, floating contextual action chips, AI Suggestions Sidebar, and the **Teacher Approval Gate**. |
| **FastAPI Backend & AI Services** | Handwriting/math OCR, compute engine, diagram generation & beautification, definition autocomplete, educational image search, session persistence, and lecture export. |

> **Architectural Rule:** The frontend communicates exclusively with the InkPilot backend and **never** calls external AI models or providers directly. For the detailed integration design, see [Excalidraw_Frontend_Workflow.md](docs/02_Project_Workflow/Excalidraw_Frontend_Workflow.md).

---

## Core Features (Version 1)

At the start of a lecture, the teacher selects a **Subject** (e.g., Mathematics, Physics, Chemistry, Biology, Computer Science) and an optional **Topic** (e.g., *Matrices*, *Human Heart*, *Binary Trees*). This context powers all assistance throughout the session:

- **Smart Ink Recognition** — Recognizes handwritten English text, mathematical expressions, symbols, and shapes.
- **AI Compute Assistant** — Detects tedious calculations (matrix multiplication, inverse, transpose, determinants, fraction & algebraic simplification) and offers a **Compute** action without solving entire exercises automatically.
- **AI Diagram Box** — Draw a box and write a prompt (e.g., *Plant Cell*, *CPU Architecture*, *Benzene*) to generate or insert a clean educational diagram inside the box.
- **Definition Autocomplete** — Suggests completions for standard definitions, scientific laws, and mathematical theorems as the teacher writes.
- **Smart Diagram Beautifier** — Converts rough hand-drawn flowcharts, UML, block, network, and architecture sketches into aligned, clean diagrams while preserving layout.
- **Smart Shape Recognition** — Refines rough circles, rectangles, triangles, ellipses, arrows, and straight lines into crisp geometry.
- **AI Suggestions Panel** — Context-aware sidebar surfacing relevant formulas, definitions, related concepts, and diagram templates.
- **Smart Image Search** — Find and insert classroom-ready educational visuals directly inside the whiteboard without switching to a browser.
- **Lecture Export** — Export completed lectures as **PDF**, **PNG**, reusable whiteboard sessions, or recognized text with accepted AI additions.

---

## Core Design Principles

1. **Teacher First** — Enhance instruction without diminishing the educator's style or authority.
2. **AI Assists, Never Replaces** — Automate mechanical work; leave explanation and reasoning to the teacher.
3. **Human Approval is Mandatory** — Nothing is added to or modified on the canvas without explicit confirmation.
4. **Preserve Classroom Flow** — Keep interactions lightweight, timely, and free of context switches.
5. **Context-Aware & Transparent** — Ground suggestions in the active lecture and clearly distinguish AI previews from teacher ink.
6. **Simplicity, Reliability & Extensibility** — Favor dependable, modular engineering over feature bloat.

---

## Technology Stack

### Current Stack
| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, `@excalidraw/excalidraw` |
| **Backend** | Python, FastAPI *(architecture defined, implementation upcoming)* |
| **Version Control** | Git, GitHub |

### Planned Additions
- **Database:** PostgreSQL (sessions, whiteboard state, AI history)
- **AI Services:** OCR Engine, Vision Models, Large Language Models (LLMs), symbolic math engine

See [Tech_Stack.md](docs/01_Product_Requirements/Tech_Stack.md) for full details.

---

## Repository Structure

```text
InkPilot/
├── docs/                                # Project vision, requirements, workflows & setup guides
│   ├── 00_Project_Vision/               # Vision, Mission, Goals, Scope, Principles, Target Users
│   ├── 01_Product_Requirements/         # Feature tracking & official Tech Stack
│   ├── 02_Project_Workflow/             # Excalidraw frontend window integration workflow
│   └── 98_Setup/                        # Local development setup guide
├── frontend/                            # React + TypeScript + Vite + Excalidraw application
├── backend/                             # (Planned) FastAPI REST APIs & orchestration services
├── ai/                                  # (Planned) OCR, vision, compute & LLM pipelines
├── Context.md                           # High-level project context & subject capabilities
├── LICENSE                              # MIT License
└── README.md
```

---

## Getting Started

### Prerequisites
- **Git**
- **Node.js** (LTS v24.x recommended) and **npm**

### Run the Frontend Locally

```bash
# 1. Clone the repository
git clone https://github.com/KedarHiremath/InkPilot.git
cd InkPilot

# 2. Install frontend dependencies
cd frontend
npm install

# 3. Start the Vite development server
npm run dev
```

Open **`http://localhost:5173`** in your browser to launch the embedded Excalidraw whiteboard window.

> For full environment notes, troubleshooting, and npm scripts, see [Development_Setup.md](docs/98_Setup/Development_Setup.md).

---

## Documentation

| Category | Document | Description |
| :--- | :--- | :--- |
| **Project Vision** | [Vision.md](docs/00_Project_Vision/Vision.md) | Long-term vision for AI-assisted teaching |
| | [Mission.md](docs/00_Project_Vision/Mission.md) | Core mission and guiding objectives |
| | [Problem_Statement.md](docs/00_Project_Vision/Problem_Statement.md) | Classroom friction InkPilot addresses |
| | [Goals.md](docs/00_Project_Vision/Goals.md) | Version 1 goals and measurable success criteria |
| | [Scope.md](docs/00_Project_Vision/Scope.md) | In-scope vs. out-of-scope boundaries for V1 |
| | [Product_Principles.md](docs/00_Project_Vision/Product_Principles.md) | Ten design principles governing every feature |
| | [Target_Users.md](docs/00_Project_Vision/Target_Users.md) | Educator personas, pain points, and needs |
| **Requirements** | [Feature_List.md](docs/01_Product_Requirements/Feature_List.md) | End-to-end V1 feature implementation tracker |
| | [Tech_Stack.md](docs/01_Product_Requirements/Tech_Stack.md) | Approved technologies and architectural rules |
| **Workflow** | [Excalidraw_Frontend_Workflow.md](docs/02_Project_Workflow/Excalidraw_Frontend_Workflow.md) | How Excalidraw connects as the frontend whiteboard window |
| **Setup** | [Development_Setup.md](docs/98_Setup/Development_Setup.md) | Local development environment setup guide |

---

## Project Status

InkPilot is currently in **active early development**:
- ✅ Project vision, principles, scope, goals, and tech stack defined
- ✅ Frontend foundation initialized with React, TypeScript, Vite, and Excalidraw
- ✅ Excalidraw frontend window integration workflow documented
- 🚧 Whiteboard adapter layer, session context UI, and FastAPI backend architecture

Track granular progress in [Feature_List.md](docs/01_Product_Requirements/Feature_List.md).

---

## Long-Term Vision

Beyond Version 1, InkPilot aims to evolve into a comprehensive classroom platform supporting voice commands, live lecture transcription, AI-generated study notes, multi-language handwriting recognition, real-time collaboration, and a modular plugin ecosystem—while always staying true to its core belief:

**The teacher teaches. AI assists.**

---

## License

This project is licensed under the **MIT License** — see [LICENSE](LICENSE) for details.

---

## Author

Developed by **Kedar Hiremath** as a portfolio-grade project exploring AI-assisted educational technology and modern full-stack software engineering.

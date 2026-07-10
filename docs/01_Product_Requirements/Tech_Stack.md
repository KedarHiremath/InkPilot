# InkPilot - Technology Stack

## Purpose

This document defines the official technology stack used for the InkPilot project.

The stack is selected to maximize maintainability, modularity, developer productivity, and long-term scalability while keeping the project suitable for a portfolio-grade software engineering project.

---

# Current Technology Stack

## Frontend

| Technology | Purpose |
|------------|---------|
| React | User Interface Library |
| TypeScript | Type-safe frontend development |
| Vite | Frontend build tool and development server |
| Excalidraw | Whiteboard engine and infinite canvas |

---

## Backend

| Technology | Purpose |
|------------|---------|
| Python | Backend programming language |
| FastAPI | REST API framework |

---

## Version Control

| Technology | Purpose |
|------------|---------|
| Git | Version Control |
| GitHub | Repository Hosting |

---

# Current Architecture

```
Frontend
        │
        ▼
Backend
```

The frontend communicates exclusively with the backend.

The frontend must never communicate directly with AI models or external AI providers.

---

# Excalidraw Integration

InkPilot uses **Excalidraw** as its whiteboard engine.

Excalidraw is **not** developed as part of InkPilot.

Instead, InkPilot extends Excalidraw by building an AI-assisted educational layer around it.

Responsibilities of Excalidraw include:

- Infinite Canvas
- Drawing Tools
- Shape Editing
- Text Editing
- Selection
- Pan & Zoom
- Export
- Import

InkPilot is responsible for:

- OCR
- AI Assistance
- Diagram Generation
- Diagram Beautification
- Compute Assistance
- Definition Assistance
- Lecture Export
- AI Suggestions

Unless absolutely necessary, Excalidraw source code should not be modified. InkPilot should interact with it through its public APIs and integration points.

---

# Planned Technologies

The following technologies are planned but have not yet been integrated into the project.

## Database

- PostgreSQL

## Artificial Intelligence

- OCR Engine
- Vision Models
- Large Language Models (LLMs)

These technologies will be documented further as they are introduced into the project.
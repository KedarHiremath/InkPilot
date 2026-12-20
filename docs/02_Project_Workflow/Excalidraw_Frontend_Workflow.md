# InkPilot — Excalidraw Frontend Window Workflow

## Purpose

This document defines the architecture and engineering workflow for embedding **Excalidraw** (`@excalidraw/excalidraw`) as the primary **frontend whiteboard window** in InkPilot and connecting it cleanly to InkPilot's teacher-first UI shell and FastAPI backend.

It establishes:

- How Excalidraw is mounted and controlled as a host-managed React window without modifying Excalidraw's source code.
- How teacher interactions (handwriting, shapes, diagram boxes, selections) flow **out** of Excalidraw to the InkPilot backend.
- How AI suggestions pass through a mandatory **Teacher Approval Gate** before being committed **back into** Excalidraw.
- How all V1 InkPilot workflows (Compute Assistant, Diagram Box, Diagram Beautifier, Definition Autocomplete, Smart Image Search, and Lecture Export) connect through one unified adapter layer.

---

## Architectural Rules & Boundaries

Per [Tech_Stack.md](../01_Product_Requirements/Tech_Stack.md) and [Product_Principles.md](../00_Project_Vision/Product_Principles.md), every part of the Excalidraw integration must obey four rules:

1. **Zero Excalidraw Forking** — Consume `@excalidraw/excalidraw` strictly through its public React props, slot components, utility functions, and `ExcalidrawImperativeAPI`. Never patch Excalidraw internals.
2. **Backend-Only AI Communication** — The frontend communicates exclusively with the InkPilot FastAPI backend over REST (and WebSocket/SSE if streaming is added later). It must **never** call OCR, vision, or LLM providers directly.
3. **Mandatory Teacher Approval Gate** — Backend AI outputs are rendered only as lightweight previews, contextual chips, or sidebar cards. Nothing mutates the Excalidraw scene until the teacher clicks **Accept**.
4. **Adapter Isolation** — All Excalidraw-specific types and imperative calls are encapsulated inside a dedicated `WhiteboardBridge` / controller hook so feature components remain modular and easy to evolve.

---

## 1. High-Level System & Window Architecture

InkPilot treats the browser viewport (`100vw × 100vh`) as a layered workspace where **Excalidraw forms the base whiteboard window** and **InkPilot extends it through native UI slots and coordinate-synced overlays**.

```mermaid
flowchart TB
    subgraph Browser["Frontend Application (React + TypeScript + Vite)"]
        direction TB
        subgraph Shell["InkPilot Workspace Shell"]
            SessionBar["Top-Right Slot (renderTopRightUI)<br/>Subject/Topic Badge • AI Toggle • Save/Export"]
            AISidebar["Native Excalidraw Sidebar (<Sidebar name='inkpilot-ai'>)<br/>AI Suggestions • Formulas • Definitions • Image Search"]
            MainMenuSlot["Custom <MainMenu><br/>New/Load Session • Lecture Export (PDF/PNG/JSON)"]
            Overlay["Viewport Overlay Layer (sceneCoordsToViewportCoords)<br/>Floating Action Chips • Approval Preview Modal"]
        end

        Bridge["WhiteboardBridge (useExcalidrawController)<br/>• Captures excalidrawAPI handle<br/>• Debounces onChange & onPointerUp<br/>• Extracts cropped region snapshots<br/>• Commits approved updates with Undo support"]

        subgraph CanvasWindow["Excalidraw Whiteboard Window (<Excalidraw />)"]
            Canvas["Infinite Canvas • Freehand Ink • Shapes • Text • Pan/Zoom • Undo/Redo"]
        end

        Shell <--> Bridge
        Bridge <-->|"Public Props & ExcalidrawImperativeAPI"| CanvasWindow
    end

    Bridge <-->|"HTTP / JSON REST API"| Backend["FastAPI Backend<br/>Session • Export • AI Orchestration"]
    Backend <--> AIServices["AI Services<br/>OCR • Math Compute • Vision • LLMs • Image Search"]
    Backend <--> DB[("PostgreSQL (Planned)")]
```

### Visual Layout of the Frontend Window

```text
+---------------------------------------------------------------------------------+
| [= MainMenu]          [ Excalidraw Native Drawing Toolbar ]   [Subject | AI | Export] |
|   New Session                                                  (renderTopRightUI)     |
|   Load Session                                                                        |
|   Export Lecture                                                                      |
|                                                                  +------------------+ |
|                                                                  |  InkPilot AI     | |
|                                                                  |  Sidebar         | |
|      [ 1  2 ]   [ 5  6 ]                                         |  (<Sidebar />)   | |
|      [ 3  4 ] x [ 7  8 ]  <-- Teacher's handwritten ink          |                  | |
|                                                                  |  • Suggestions   | |
|            +-------------------------+                           |  • Definitions   | |
|            | [Compute]  [Dismiss]    | <-- Floating Action Chip  |  • Formulas      | |
|            +-------------------------+     (Overlay Layer)       |  • Image Search  | |
|                                                                  |                  | |
|                                                                  +------------------+ |
| [Zoom / Undo / Redo]          [ <Footer> InkPilot Status ]                 [Help]     |
+---------------------------------------------------------------------------------+
```

### Why Use Excalidraw's Native Extension Slots?

Instead of fighting Excalidraw's z-index stack or duplicating menus, InkPilot plugs directly into Excalidraw's built-in extension points (available in `@excalidraw/excalidraw@^0.18.1`):

| Excalidraw Extension Point | InkPilot Role |
| :--- | :--- |
| `<Excalidraw excalidrawAPI={...} />` | Mounts the full-viewport whiteboard window and hands the imperative controller (`ExcalidrawImperativeAPI`) to `WhiteboardBridge`. |
| `renderTopRightUI` prop | Renders the active **Subject / Topic** pill, **AI Assistant Sidebar toggle**, and quick **Save / Export** controls cleanly alongside Excalidraw's native toolbar. |
| `<MainMenu>` child | Replaces/extends the hamburger menu with InkPilot session actions (New Session, Load Session, Lecture Export to PDF/PNG/Session JSON) alongside standard canvas actions. |
| `<Sidebar name="inkpilot-ai">` child | Docks the **AI Suggestions Panel** & **Smart Image Search** directly inside Excalidraw's layout so resizing, docking, and mobile responsiveness work automatically. |
| `<WelcomeScreen>` child | Displays a clean InkPilot landing state prompting the teacher to select a **Subject** and **Topic** (or load a previous lecture). |
| `<Footer>` child | Displays subtle, non-intrusive status (e.g., *"Analyzing region..."*, *"Session saved"*). |
| Custom Overlay `<div>` (sibling layer) | Hosts floating **Contextual Action Chips** (`Compute`, `Beautify`, `Insert Diagram`, `Autocomplete`) positioned next to active strokes using `sceneCoordsToViewportCoords` and the **Teacher Approval Modal**. |

---

## 2. Connecting Excalidraw via the WhiteboardBridge Pattern

Currently, `frontend/src/App.tsx` renders a bare `<Excalidraw />` component. To connect it to InkPilot's full workflow without tangling UI code with canvas internals, introduce a **WhiteboardBridge** layer (`useExcalidrawController` + `ExcalidrawWindow.tsx`).

The bridge manages **five lifecycle stages**:

### Stage 1 — Window Mounting & Session Initialization

1. Teacher creates or opens a lecture session (selecting **Subject** and optional **Topic**).
2. `ExcalidrawWindow` mounts `<Excalidraw />` inside a full-height container (`width: 100vw; height: 100vh`) and stores the imperative handle via `excalidrawAPI={(api) => setExcalidrawAPI(api)}`.
3. If loading an existing session from `GET /api/sessions/{id}`, the bridge hydrates the canvas via `initialData` (or `excalidrawAPI.updateScene(...)` + `excalidrawAPI.addFiles(...)` for embedded images).

```tsx
// Conceptual sketch of the ExcalidrawWindow host component
import { useState, useCallback } from "react";
import {
  Excalidraw,
  MainMenu,
  Sidebar,
  WelcomeScreen,
  Footer,
} from "@excalidraw/excalidraw";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import "@excalidraw/excalidraw/index.css";

export function ExcalidrawWindow() {
  const [excalidrawAPI, setExcalidrawAPI] =
    useState<ExcalidrawImperativeAPI | null>(null);

  // Connected to WhiteboardBridge hooks:
  // - handleSceneChange (debounced via getSceneVersion)
  // - handlePointerUp (stroke completion trigger)
  // - handleScrollChange (re-anchors floating action chips)

  return (
    <div style={{ position: "relative", width: "100vw", height: "100vh" }}>
      <Excalidraw
        excalidrawAPI={(api) => setExcalidrawAPI(api)}
        onChange={handleSceneChange}
        onPointerUp={handlePointerUp}
        onScrollChange={handleScrollChange}
        renderTopRightUI={() => <SessionTopBar api={excalidrawAPI} />}
        UIOptions={{
          canvasActions: {
            export: { saveFileToDisk: true },
          },
        }}
      >
        <MainMenu>
          <MainMenu.Item onSelect={openNewSessionModal}>New Lecture Session</MainMenu.Item>
          <MainMenu.Item onSelect={openExportModal}>Export Lecture (PDF / PNG)</MainMenu.Item>
          <MainMenu.Separator />
          <MainMenu.DefaultItems.LoadScene />
          <MainMenu.DefaultItems.ClearCanvas />
          <MainMenu.DefaultItems.ToggleTheme />
        </MainMenu>

        <Sidebar name="inkpilot-ai" docked>
          <Sidebar.Header>InkPilot Assistant</Sidebar.Header>
          <AISuggestionsSidebar api={excalidrawAPI} />
        </Sidebar>

        <WelcomeScreen>
          <WelcomeScreen.Hints.ToolbarHint />
          <WelcomeScreen.Center>
            <WelcomeScreen.Center.Heading>
              InkPilot — The teacher teaches. AI assists.
            </WelcomeScreen.Center.Heading>
          </WelcomeScreen.Center>
        </WelcomeScreen>

        <Footer>
          <InkPilotStatusBadge />
        </Footer>
      </Excalidraw>

      {/* Coordinate-synced floating chips & Teacher Approval Gate */}
      <ContextualOverlayLayer api={excalidrawAPI} />
    </div>
  );
}
```

---

### Stage 2 — Observing Teacher Activity (Inbound Events)

Excalidraw fires `onChange(elements, appState, files)` frequently during drawing, dragging, and zooming. Sending raw events to the backend would overload the system and interrupt the teacher mid-stroke.

**Inbound Observation Strategy:**
1. **Version Check** — Compute `getSceneVersion(elements)` and ignore callbacks where element geometry did not actually change (e.g., pure hover/selection/zoom updates).
2. **Programmatic Mutation Guard** — Ignore `onChange` events triggered immediately by InkPilot's own `updateScene()` commits (using a short-lived `isApplyingAIUpdateRef` flag) to prevent feedback loops.
3. **Stroke-Idle Triggering** — Combine `onPointerUp` with a short idle debounce timer (e.g., **800 ms – 1200 ms** after the teacher lifts the stylus/mouse) so recognition runs only when a writing pause occurs.
4. **Spatial Clustering** — Group recently added/modified `freedraw` strokes or elements inside a drawn `rectangle` (Diagram Box) using `getCommonBounds` and `elementsOverlappingBBox`.
5. **Viewport Tracking** — Listen to `onScrollChange(scrollX, scrollY, zoom)` to smoothly reposition any visible floating action chips using `sceneCoordsToViewportCoords({ sceneX, sceneY }, appState)`.

---

### Stage 3 — Extracting Canvas Regions & Calling the FastAPI Backend

Once a teacher pauses on a newly written region (or clicks a manual trigger on a selection), `WhiteboardBridge` prepares a lightweight payload for FastAPI:

- **Cropped Region Image** — Calls `exportToBlob({ elements: targetCluster, appState, files, mimeType: "image/png" })` so only the relevant handwriting or rough diagram is rasterized—not the entire infinite canvas.
- **Structured Scene Metadata** — Includes element IDs, bounding box (`x, y, width, height`), element types (`freedraw`, `rectangle`, `arrow`, `text`), and any existing text elements in the region.
- **Lecture Context** — Attaches `sessionId`, `subject`, `topic`, and a rolling summary of recent recognized board text.

| Feature | Frontend Trigger | Backend Endpoint (Planned) | Payload Sent |
| :--- | :--- | :--- | :--- |
| **Smart Ink Recognition** | Idle pause after handwriting strokes | `POST /api/ai/ocr` | Cropped PNG blob + bounding box + session context |
| **AI Compute Assistant** | OCR detects matrix/math expression, teacher clicks **Compute** | `POST /api/ai/compute` | Recognized LaTeX/math expression + region bounds + context |
| **AI Diagram Box** | Rectangle containing written prompt (or Diagram Box tool) | `POST /api/ai/diagram` | Prompt text + target box dimensions (`width`, `height`) + subject |
| **Definition Autocomplete** | Partial definition/law detected in handwriting | `POST /api/ai/define` | Prefix text + subject + topic |
| **Smart Diagram Beautifier** | Teacher selects rough flowchart/UML strokes & clicks **Beautify** | `POST /api/ai/beautify` | Cropped PNG + rough element bounds + subject |
| **Smart Image Search** | Query from AI Sidebar or Diagram Box | `POST /api/ai/images/search` | Search query + subject + topic |
| **AI Suggestions Panel** | Context updates periodically during lecture | `POST /api/ai/suggestions` | Subject + topic + recent recognized concepts |
| **Session Save / Load** | Auto-save timer or manual save | `PUT /api/sessions/{id}` | `serializeAsJSON(elements, appState, files, "local")` |

---

### Stage 4 — Teacher Approval Gate (Human-in-the-Loop)

When FastAPI returns a suggestion, **InkPilot never modifies the Excalidraw scene directly**. Instead:

1. **Contextual Action Chip** appears near the target region's bottom-right corner (converted via `sceneCoordsToViewportCoords`), e.g.:
   - `[ Compute Matrix Product ]`
   - `[ Beautify Flowchart ]`
   - `[ Complete Newton's Second Law ]`
   - `[ Generate Diagram: Human Heart ]`
2. Clicking the chip opens a lightweight **Approval Preview** (popover or card inside `<Sidebar name="inkpilot-ai">`) displaying the proposed output.
3. The teacher chooses one of three actions:
   - **Accept** → Hands the approved payload to `WhiteboardBridge` for canvas insertion.
   - **Edit / Regenerate** → Refines prompt or picks an alternative image/template.
   - **Dismiss** → Clears the suggestion silently without touching the canvas.

---

### Stage 5 — Committing Approved Output Back into Excalidraw

When the teacher approves a suggestion, `WhiteboardBridge` translates the backend response into valid Excalidraw primitives and commits it atomically so **native Undo (`Ctrl+Z`) reverses the entire AI insertion in one step**.

#### A. Inserting Text, Computed Results, or Definitions
Use `convertToExcalidrawElements` to turn lightweight element skeletons into full Excalidraw elements, then merge them using `updateScene` with `CaptureUpdateAction.IMMEDIATELY`:

```ts
import {
  convertToExcalidrawElements,
  CaptureUpdateAction,
} from "@excalidraw/excalidraw";

function insertApprovedText(
  api: ExcalidrawImperativeAPI,
  text: string,
  anchor: { x: number; y: number }
) {
  const newElements = convertToExcalidrawElements([
    {
      type: "text",
      x: anchor.x,
      y: anchor.y,
      text,
      fontSize: 22,
      strokeColor: "#1971c2", // Subtle visual cue distinguishing AI-inserted content
    },
  ]);

  api.updateScene({
    elements: [...api.getSceneElements(), ...newElements],
    captureUpdate: CaptureUpdateAction.IMMEDIATELY,
  });

  api.setToast({ message: "Inserted onto board (Ctrl+Z to undo)", duration: 2500 });
}
```

#### B. Replacing Rough Sketches (Smart Shape & Diagram Beautifier)
1. Generate clean rectangles, diamonds, arrows, and bound text labels via `convertToExcalidrawElements`, scaled to match the teacher's original bounding box.
2. Filter out (or mark `isDeleted: true` on) the original rough `sourceElementIds` and append the beautified elements in a **single** `updateScene` call with `CaptureUpdateAction.IMMEDIATELY`.
3. If the teacher dislikes the result, a single `Ctrl+Z` restores their original hand-drawn sketch intact.

#### C. Inserting Educational Images & Generated Diagrams (AI Diagram Box / Smart Image Search)
Excalidraw stores image binary payloads separately from image elements. Insertion is always a **two-step commit**:
1. Register the image data via `excalidrawAPI.addFiles([{ id: fileId, dataURL, mimeType, created: Date.now() }])`.
2. Insert an Excalidraw `image` element referencing `fileId`, fitted inside the teacher's Diagram Box bounds (or centered in the visible viewport via `getVisibleSceneBounds`), using `excalidrawAPI.updateScene(...)`.

---

## 3. End-to-End Interaction Workflows

### Workflow A — Live Handwriting to Approved AI Compute / Definition

```mermaid
sequenceDiagram
    actor Teacher
    participant Excalidraw as Excalidraw Window
    participant Bridge as WhiteboardBridge
    participant Gate as Approval Overlay
    participant API as FastAPI Backend

    Teacher->>Excalidraw: Writes matrix multiplication or partial definition
    Excalidraw-->>Bridge: onChange() + onPointerUp()
    Note over Bridge: Waits ~1s writing pause (debounce)
    Bridge->>Excalidraw: exportToBlob(recentStrokeCluster)
    Excalidraw-->>Bridge: Cropped PNG + scene bounds
    Bridge->>API: POST /api/ai/ocr (PNG + Subject/Topic)
    API-->>Bridge: Recognized math/text + suggested action ("Compute" / "Autocomplete")
    Bridge->>Gate: Anchor floating action chip via sceneCoordsToViewportCoords()
    Gate-->>Teacher: Shows non-intrusive [Compute] chip next to strokes
    Teacher->>Gate: Clicks [Compute]
    Gate->>API: POST /api/ai/compute (expression + context)
    API-->>Gate: Computed result preview
    Gate-->>Teacher: Displays preview [Accept | Dismiss]
    Teacher->>Gate: Clicks [Accept]
    Gate->>Bridge: commitApprovedElements(result, targetBounds)
    Bridge->>Excalidraw: updateScene({ elements, captureUpdate: IMMEDIATELY })
    Excalidraw-->>Teacher: Clean result appears on board (Undo-ready)
```

---

### Workflow B — AI Diagram Box & Smart Image Search

```mermaid
sequenceDiagram
    actor Teacher
    participant Excalidraw as Excalidraw Window
    participant Bridge as WhiteboardBridge
    participant Sidebar as AI Sidebar / Preview
    participant API as FastAPI Backend

    Teacher->>Excalidraw: Draws rectangle & writes "Human Heart" inside
    Excalidraw-->>Bridge: onPointerUp() detects strokes inside rectangle BBox
    Bridge->>API: POST /api/ai/ocr (cropped box PNG)
    API-->>Bridge: Prompt = "Human Heart" (Biology)
    Bridge->>Sidebar: Offers [Generate Diagram] / [Search Educational Image]
    Teacher->>Sidebar: Clicks [Generate Diagram] and reviews options
    Sidebar->>API: POST /api/ai/diagram (prompt, boxWidth, boxHeight, subject)
    API-->>Sidebar: Diagram PNG / SVG dataURL or Excalidraw element skeleton
    Teacher->>Sidebar: Clicks [Insert into Box]
    Sidebar->>Bridge: insertIntoDiagramBox(asset, boxBounds, promptElementIds)
    Bridge->>Excalidraw: addFiles([binaryFileData])
    Bridge->>Excalidraw: updateScene(remove prompt strokes + insert fitted image/diagram)
    Excalidraw-->>Teacher: Clean labeled diagram fits neatly inside the box
```

---

### Workflow C — Lecture Export (PDF / PNG / Session)

```mermaid
flowchart LR
    Trigger["Teacher clicks Export Lecture<br/>(MainMenu or Top-Right Bar)"] --> Choice{"Export Format"}
    Choice -->|PNG| ExcalidrawPNG["excalidrawAPI.getSceneElements()<br/>→ exportToBlob(PNG)<br/>→ Immediate browser download"]
    Choice -->|Whiteboard Session| SessionJSON["serializeAsJSON(elements, appState, files)<br/>→ Download .inkpilot.json / Save to Backend"]
    Choice -->|PDF + Recognized Notes| BackendPDF["Send PNG/SVG + recognized lecture text<br/>→ POST /api/export/pdf<br/>→ FastAPI compiles formatted lecture PDF"]
```

---

## 4. Recommended Frontend Directory Structure

As InkPilot grows beyond the initial `frontend/src/App.tsx` scaffold, organize the frontend so Excalidraw integration stays cleanly separated from business logic and backend API calls:

```text
frontend/src/
├── main.tsx
├── App.tsx                             # Root router/shell (Session Setup + Workspace)
├── components/
│   ├── whiteboard/
│   │   ├── ExcalidrawWindow.tsx        # Hosts <Excalidraw />, MainMenu, Sidebar, Footer
│   │   ├── SessionTopBar.tsx           # Rendered inside renderTopRightUI
│   │   └── ContextualOverlayLayer.tsx  # Coordinate-synced floating chips & modals
│   ├── ai/
│   │   ├── AISuggestionsSidebar.tsx    # Content for <Sidebar name="inkpilot-ai">
│   │   ├── ApprovalPreviewModal.tsx    # Mandatory Teacher Approval Gate UI
│   │   ├── ImageSearchTab.tsx          # Smart Image Search inside AI Sidebar
│   │   └── ComputePreviewCard.tsx      # Math / matrix computation preview
│   └── session/
│       ├── SessionSetupModal.tsx       # Subject & Topic picker at lecture start
│       └── ExportLectureModal.tsx      # PDF, PNG & Session export dialog
├── hooks/
│   ├── useExcalidrawController.ts      # WhiteboardBridge: wraps ExcalidrawImperativeAPI
│   ├── useStrokeIdleDetector.ts        # Debounced region clustering after onPointerUp
│   └── useViewportAnchors.ts           # Maps scene bounds → screen coordinates on pan/zoom
├── services/
│   ├── apiClient.ts                    # Typed HTTP client for FastAPI backend
│   ├── aiService.ts                    # /api/ai/* calls (OCR, compute, diagram, beautify)
│   └── sessionService.ts               # /api/sessions/* and /api/export/* calls
├── store/
│   ├── sessionStore.ts                 # Active sessionId, subject, topic, recognized history
│   └── suggestionStore.ts              # Pending suggestions awaiting teacher approval
└── types/
    ├── session.ts                      # Subject, Topic, Session models
    └── ai.ts                           # Suggestion, ComputeResult, DiagramPayload models
```

---

## 5. Key Engineering Guardrails

1. **Prevent `onChange` Feedback Loops** — Whenever `WhiteboardBridge` calls `excalidrawAPI.updateScene(...)` to insert accepted AI content, track the inserted element IDs (or set a ref guard) so the AI pipeline does not re-OCR its own newly inserted output.
2. **Preserve Native Undo/Redo** — Always pass `captureUpdate: CaptureUpdateAction.IMMEDIATELY` on approved AI insertions/replacements so teachers can undo any AI change cleanly with `Ctrl+Z`.
3. **Never Interrupt Active Writing** — Gate background recognition on `onPointerUp` + idle timeout, and cancel in-flight OCR requests (via `AbortController`) if the teacher resumes writing in the same region.
4. **Coordinate Stability Across Zoom & Pan** — Never store screen pixel coordinates for pending suggestions. Always store **Excalidraw scene coordinates** (`x, y, width, height`) and project them to viewport pixels on demand using `sceneCoordsToViewportCoords(point, appState)`.
5. **Visual Distinction for AI Content** — Per *Transparency Over Automation*, render preview overlays with a clear badge/tint and optionally style newly inserted AI elements distinctly (while keeping them fully editable with native Excalidraw tools).
6. **Browser Compatibility** — As noted in [Development_Setup.md](../98_Setup/Development_Setup.md), validate canvas rendering primarily in Chromium-based browsers (Edge / Chrome) and guard viewport container sizing (`100vw × 100vh`, `overflow: hidden`) to avoid canvas max-size warnings in Firefox.

---

## 6. Phased Implementation Plan

| Phase | Milestone | Deliverable |
| :--- | :--- | :--- |
| **Phase 1** | **Host Window & Bridge** | Refactor `App.tsx` into `ExcalidrawWindow.tsx` + `useExcalidrawController.ts`; wire `excalidrawAPI`, `<MainMenu>`, `<Sidebar>`, and `renderTopRightUI`. |
| **Phase 2** | **Session Context & Local Export** | Add `SessionSetupModal` (Subject/Topic), session state store, and local PNG / JSON export via `exportToBlob` & `serializeAsJSON`. |
| **Phase 3** | **Region Capture & Approval Overlay** | Build `useStrokeIdleDetector`, cropped `exportToBlob` snapshots, `ContextualOverlayLayer` (`sceneCoordsToViewportCoords`), and `ApprovalPreviewModal` using mock backend responses. |
| **Phase 4** | **FastAPI Backend Connection** | Connect `services/aiService.ts` and `services/sessionService.ts` to live FastAPI endpoints for OCR, Compute Assistant, Diagram Box, Diagram Beautifier, Definition Autocomplete, and Smart Image Search. |
| **Phase 5** | **Polish & Classroom Testing** | Tune debounce latencies, verify Undo/Redo across all AI insertions, test stylus input ergonomics, and validate end-to-end lecture exports. |

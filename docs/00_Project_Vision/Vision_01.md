# InkPilot — Product Concept and Initial Architecture

## 1. Overview

InkPilot is an AI-assisted educational whiteboard designed to help teachers create, explain, improve and organize educational content while teaching.

It builds on Excalidraw as its underlying whiteboard engine and introduces an AI assistance layer that understands teacher-created content and provides relevant educational assistance.

The primary objective is not to replace the teacher or the existing whiteboard experience. Instead, InkPilot aims to make the teaching process more efficient by reducing repetitive work and helping teachers create better educational material.

**Core principle: The teacher teaches. AI assists.**

All AI-generated modifications to the whiteboard must be presented to the teacher for review and approval before being applied.

---

## 2. Product Vision

InkPilot aims to become an intelligent educational whiteboard that understands what a teacher writes, draws or requests and provides appropriate assistance based on the context.

Rather than continuously sending the entire whiteboard to an AI model, InkPilot will allow teachers to explicitly select an AI mode and the relevant canvas content.

This makes the system more predictable, efficient and easier to control.

### Core objectives

- Understand handwritten and digitally created educational content.
- Recognize and process mathematical equations.
- Improve written educational content.
- Understand and improve diagrams.
- Generate educational content from natural-language instructions.
- Provide context-aware assistance based on subject and academic level.
- Preserve teacher control over all AI-generated canvas changes.

---

## 3. Technology Foundation

### Existing whiteboard engine

**Excalidraw**

Excalidraw will be used as the underlying drawing engine instead of developing a custom whiteboard from scratch.

It provides:

- Freehand drawing.
- Shapes and geometric objects.
- Text elements.
- Arrows and connectors.
- Element selection and manipulation.
- Canvas viewport and zoom controls.
- Scene access and updates.
- Image export and programmatic scene updates.

InkPilot will integrate with Excalidraw through its available APIs.

The Excalidraw integration should be encapsulated in a dedicated frontend module so that the rest of InkPilot does not depend directly on Excalidraw implementation details.

### Selected technology stack

| Layer | Technology |
|---|---|
| Frontend | React |
| Language | TypeScript |
| Build tool | Vite |
| Whiteboard | Excalidraw |
| Backend | Python |
| Backend framework | FastAPI |
| Database | PostgreSQL (planned) |
| Mathematical computation | SymPy |
| Image processing | OpenCV (candidate) |
| AI capabilities | OCR, VLMs and LLMs |
| Version control | Git and GitHub |

AI providers and models will be selected based on the requirements, accuracy, latency and cost of each feature.

---

## 4. Core User Interaction: Four AI Modes

InkPilot V1 will introduce four primary AI modes in its interface.

1. Equation
2. Text
3. Diagram
4. Prompt

These modes communicate the teacher's intended purpose to InkPilot.

They should be implemented as selectable AI modes rather than separate drawing engines. Excalidraw continues to manage the underlying canvas elements.

### 4.1 Equation Mode

**Purpose:** Recognize, interpret and solve handwritten or digitally created mathematical equations.

#### Workflow

1. Teacher selects Equation mode.
2. Teacher writes or draws an equation.
3. Teacher selects the relevant equation or region.
4. InkPilot extracts the selected content.
5. The recognition system converts the handwritten equation into a mathematical representation.
6. The equation-solving service processes the recognized expression.
7. InkPilot presents the answer and explanation.

#### Possible operations

- Solve with final answer.
- Solve with detailed steps.
- Explain the mathematical concept.
- Generate a similar example.

#### AI components

- Handwriting recognition / Math OCR.
- Vision models when visual interpretation is required.
- SymPy for symbolic computation.
- LLM for explanations and educational guidance.

**Important design decision:** Mathematical computation should not rely exclusively on an LLM. Deterministic mathematical tools such as SymPy should handle supported symbolic calculations.

### 4.2 Text Mode

**Purpose:** Recognize, correct and improve educational text.

#### Workflow

1. Teacher selects Text mode.
2. Teacher writes a definition, paragraph or notes.
3. Teacher selects the relevant content.
4. InkPilot extracts text directly from typed Excalidraw elements or performs OCR on handwritten content.
5. The text-processing service identifies errors and improves the content.
6. The revised content is presented to the teacher.

#### Possible operations

- Correct grammar.
- Correct spelling.
- Improve wording.
- Simplify language.
- Summarize content.
- Expand explanations.
- Convert content into exam-oriented notes.

#### AI components

- OCR for handwriting.
- LLM for text correction and refinement.

### 4.3 Diagram Mode

**Purpose:** Understand, improve and generate educational diagrams.

#### Workflow

1. Teacher selects Diagram mode.
2. Teacher draws a rough diagram or selects an existing diagram.
3. InkPilot captures the relevant Excalidraw elements and a rendered visual representation.
4. The diagram-understanding service identifies its components and relationships.
5. InkPilot suggests improvements or alternative representations.
6. The teacher reviews the proposed output.

#### Possible operations

- Understand an existing diagram.
- Beautify a rough diagram.
- Identify missing components.
- Find reference diagrams.
- Generate a new diagram.
- Improve an existing diagram.

#### AI components

- Vision-Language Model for visual interpretation.
- LLM for semantic understanding and generation.
- Graph and layout algorithms for positioning and organization.
- Image search for reference diagrams.
- Image generation for original visual assets when appropriate.

**Important design decision:** Whenever practical, simple diagrams should be generated as native Excalidraw elements rather than flattened images. This allows teachers to edit the generated content.

### 4.4 Prompt Mode

**Purpose:** Allow teachers to give natural-language instructions and receive educational content or actions.

This mode acts as a general AI command interface.

#### Example prompts

**Example 1: Mathematical example**

Prompt: "Solve an example of linear algebra for a first-year BTech student."

Expected behaviour:
- Understand the educational level.
- Select an appropriate example.
- Solve it.
- Present the solution and explanation.

**Example 2: Diagram generation**

Prompt: "Draw a diagram of 8086 CPU architecture."

Expected behaviour:
- Understand the requested architecture.
- Retrieve a suitable reference diagram or generate an original diagram.
- Prefer an editable diagram where practical.
- Present the result for approval.

**Example 3: Short notes**

Prompt: "Write a five-point short note on cloud computing."

Expected behaviour:
- Generate five concise points.
- Format the content appropriately.
- Present it on the whiteboard after approval.

#### AI components

- LLM for instruction understanding and planning.
- OCR or vision models when the prompt is handwritten.
- Specialized mathematical and diagram services.
- Image retrieval or generation tools where required.

**Terminology:** This feature is called Prompt Mode or AI Command Mode, not Prompt Injection. Prompt injection is a separate AI security concept.

---

## 5. Understanding How Excalidraw Stores Content

Excalidraw stores the whiteboard as a scene containing structured drawing elements.

It does not simply treat the entire whiteboard as one image.

Examples of element types include:

| Element | Description |
|---|---|
| Rectangle | Rectangular shape |
| Ellipse | Circle or oval |
| Diamond | Diamond shape |
| Text | Typed text |
| Arrow | Directional connector |
| Line | Straight line |
| FreeDraw | Freehand drawing or handwriting |
| Image | Inserted image |

Each element has properties such as:

- Unique identifier.
- Element type.
- Position.
- Width and height.
- Rotation.
- Stroke and fill properties.
- Text or drawing-specific information.
- Deletion state.

Freehand drawing elements also contain stroke-point information.

### Typed text versus handwriting

This distinction is important:

**Typed text:** The text content is already available in the Excalidraw element.

**Freehand handwriting:** Excalidraw stores the drawing representation, not automatically the recognized words. OCR or handwriting recognition is needed to interpret it.

### Scene access

The frontend can access the current scene through Excalidraw's API.

Conceptually:

```tsx
const elements = excalidrawAPI.getSceneElements();
```

Scene changes can also be observed through the Excalidraw `onChange` callback.

The callback provides element information, editor state and associated image files.

InkPilot will use these capabilities to capture relevant canvas information.

---

## 6. AI Input Architecture

InkPilot should maintain two primary representations of teacher-created content.

### 6.1 Structured representation

Contains the actual Excalidraw data:

- Element types.
- Coordinates.
- Dimensions.
- Text content.
- Stroke information.
- Element relationships.
- Relevant metadata.

This representation is useful for understanding the structure of the drawing without relying entirely on image interpretation.

### 6.2 Visual representation

Contains a rendered image of the complete whiteboard or selected region.

This is useful for:

- Handwriting recognition.
- Mathematical notation recognition.
- Diagram interpretation.
- Understanding visual relationships.
- Recognizing rough sketches.

### 6.3 Temporal representation

Potential future capability.

This representation can track how the teacher creates content over time.

Examples:

- Which element was drawn first.
- Which elements were created together.
- How a diagram evolved.
- The order in which components were connected.

Excalidraw scene updates provide information about changes to the scene, but they are not a guaranteed raw recording of every stylus movement. Detailed pen telemetry such as pressure and tilt may require additional input instrumentation.

Temporal understanding is not a requirement for the initial V1 implementation.

---

## 7. Proposed High-Level Architecture

InkPilot will initially follow a modular monolithic architecture.

There is no need to introduce independent microservices or separate deployments for each AI capability.

### Architecture flow

```text
                    TEACHER
                       |
                       v
              REACT + EXCALIDRAW
                       |
                       v
             CANVAS INTEGRATION
                       |
                       v
             INPUT PREPROCESSING
                       |
                       v
               FASTAPI BACKEND
                       |
                       v
                AI ORCHESTRATOR
                       |
          +------------+------------+
          |            |            |
          v            v            v
       EQUATION       TEXT        DIAGRAM
       SERVICE       SERVICE      SERVICE
          |            |            |
          v            v            v
        MATH         OCR/LLM      VLM/LLM
        OCR          REFINER      LAYOUT
          |
          +------------+------------+
                       |
                       v
                 PROMPT SERVICE
                       |
                       v
                 AI RESPONSE
                       |
                       v
                 AI PREVIEW
                       |
                       v
              TEACHER APPROVAL
                       |
              +--------+--------+
              |                 |
              v                 v
            APPROVE           REJECT
              |                 |
              v                 v
        UPDATE CANVAS        DISCARD
```

The Prompt Service can invoke other specialized services through the orchestrator.

The actual implementation should avoid unnecessary duplication between services.

### Main architectural components

#### A. Canvas Integration Layer

Responsibilities:

- Capture scene changes.
- Retrieve selected elements.
- Access relevant element properties.
- Export selected regions.
- Provide a clean interface for programmatic canvas updates.
- Apply approved AI-generated content.

This layer should not contain AI processing logic.

#### B. Input Preprocessing Layer

Responsibilities:

- Validate selected content.
- Filter irrelevant elements.
- Prepare structured scene information.
- Prepare visual input when required.
- Build mode-specific AI requests.

#### C. AI Orchestrator

Responsibilities:

- Receive validated AI requests.
- Identify the requested mode and operation.
- Route requests to the appropriate service.
- Coordinate specialized tools.
- Standardize AI responses.
- Handle processing errors.

#### D. Specialized AI Services

Each service handles its own domain-specific processing.

- Equation Service
- Text Service
- Diagram Service
- Prompt Service

#### E. Teacher Approval Layer

AI-generated content must be previewed before being added to the canvas.

The teacher should be able to approve or reject the proposed changes.

---

## 8. Mode-Specific Request Schemas

A common request structure should be used, with mode-specific fields.

The selected mode represents the teacher's intent. The selected Excalidraw elements remain ordinary canvas elements.

Illustrative TypeScript contracts:

### Equation Request

```ts
interface EquationRequest {
  mode: "equation";

  source: {
    elementIds: string[];
    image?: string;
  };

  operation:
    | "final_answer"
    | "show_steps"
    | "explain"
    | "similar_example";
}
```

### Text Request

```ts
interface TextRequest {
  mode: "text";

  source: {
    elementIds: string[];
    image?: string;
  };

  operation:
    | "correct_grammar"
    | "improve_wording"
    | "simplify"
    | "summarize";
}
```

### Diagram Request

```ts
interface DiagramRequest {
  mode: "diagram";

  source: {
    elementIds: string[];
    image?: string;
  };

  operation:
    | "understand"
    | "beautify"
    | "find_reference"
    | "generate"
    | "improve";
}
```

### Prompt Request

```ts
interface PromptRequest {
  mode: "prompt";

  source: {
    elementIds: string[];
    image?: string;
  };

  instruction?: string;
}
```

These are conceptual contracts. The final definitions should be aligned with actual Excalidraw types and backend validation requirements.

### Standardized AI Response

```ts
interface AIResponse {
  taskId: string;

  mode:
    | "equation"
    | "text"
    | "diagram"
    | "prompt";

  status:
    | "completed"
    | "failed";

  result: {
    content?: string;
    elements?: GeneratedElement[];
    imageUrl?: string;
  };
}
```

The final response contract should also support error information, structured metadata and pending approval states.

---

## 9. AI Technology Selection

Different operations require different types of intelligence.

Using a single large model for everything would introduce unnecessary latency and cost.

| Feature | Recommended approach |
|---|---|
| Handwriting recognition | OCR / handwriting recognition |
| Mathematical recognition | Math OCR / vision model |
| Mathematical computation | SymPy |
| Mathematical explanation | LLM |
| Typed text correction | LLM |
| Handwritten text correction | OCR + LLM |
| Basic shape recognition | Geometry algorithms |
| Diagram interpretation | VLM + structured scene data |
| Diagram generation | LLM + structured output |
| Diagram beautification | Layout algorithms + LLM |
| Educational prompts | LLM + specialized tools |

### Role of Vision-Language Models

VLMs are important for InkPilot, but they should not be the only intelligence mechanism.

They are especially useful when InkPilot needs to interpret visual content such as:

- Rough biological diagrams.
- Circuit diagrams.
- Handwritten mathematical expressions.
- Complex educational sketches.
- Relationships that are difficult to infer from individual elements alone.

The preferred approach is hybrid:

**Structured Excalidraw data + visual representation + relevant educational context.**

---

## 10. Educational Context Awareness

A potential product differentiator is the ability to understand the educational context in which the teacher is working.

InkPilot should eventually support context such as:

- Subject.
- Topic.
- Academic level.
- Course or curriculum.
- Intended depth of explanation.

For example, the prompt:

"Explain this concept."

Could produce different explanations depending on whether the audience is:

- A first-year engineering student.
- A final-year undergraduate student.
- A postgraduate student.

This context can improve the relevance of explanations, examples, diagrams and generated educational material.

Educational context awareness is a proposed enhancement and should be validated through practical use cases.

---

## 11. Product Differentiation and Novelty

AI-powered whiteboards, AI diagram generation, equation solving and text refinement already exist in various products.

Therefore, InkPilot should not claim novelty merely because it combines these individual capabilities.

Its differentiation should be developed around:

1. **Educational context awareness:** Understanding subject, topic and academic level.
2. **Structured whiteboard understanding:** Combining Excalidraw scene information with visual interpretation.
3. **Specialized educational workflows:** Separate workflows for equations, text, diagrams and natural-language prompts.
4. **Teacher-controlled AI:** Keeping teachers in control of generated changes.
5. **Editable generated content:** Making AI-generated diagrams and educational content editable within the whiteboard wherever practical.

The product's actual differentiation will depend on implementation quality, reliability and the usefulness of these workflows compared with existing alternatives.

---

## 12. V1 Development Roadmap

Development should proceed incrementally, with each phase producing a working and testable capability.

### Phase 1 — Frontend Foundation

- Establish the React application.
- Integrate Excalidraw.
- Create the InkPilot workspace.
- Add the four AI mode selectors.
- Create the AI assistant panel.
- Establish the frontend folder structure.

### Phase 2 — Canvas Integration

- Encapsulate Excalidraw behind a canvas integration module.
- Retrieve scene elements.
- Track selected elements.
- Access typed text and freehand stroke information.
- Export selected regions as images.
- Support programmatic scene updates.
- Test the integration with generated and manually created elements.

### Phase 3 — Backend Foundation

- Set up FastAPI.
- Establish API routing.
- Define common request and response contracts.
- Implement the AI orchestrator.
- Connect frontend and backend.
- Add validation and error handling.

### Phase 4 — Input Processing Pipeline

- Capture selected canvas content.
- Prepare structured element data.
- Prepare visual representations where required.
- Implement mode-specific request creation.
- Introduce loading, failure and cancellation states.

### Phase 5 — Equation Mode

- Integrate handwriting/math recognition.
- Convert recognized equations into a structured representation.
- Integrate SymPy.
- Generate educational explanations.
- Present results for teacher approval.

### Phase 6 — Text Mode

- Support typed and handwritten content.
- Implement grammar correction.
- Implement wording refinement.
- Support educational note formatting.

### Phase 7 — Diagram Mode

- Implement diagram understanding.
- Identify diagram components.
- Generate improvement suggestions.
- Implement diagram generation and beautification.
- Explore reference image retrieval.

### Phase 8 — Prompt Mode

- Implement natural-language instruction processing.
- Identify user intent.
- Route requests to specialized services.
- Generate educational text, equations and diagrams.

### Phase 9 — Persistence and Export

- Integrate PostgreSQL.
- Implement session persistence.
- Explore autosave.
- Support lecture and whiteboard export.

### Phase 10 — Quality and Deployment

- Unit and integration testing.
- AI output validation.
- Error handling.
- Performance optimization.
- Security and input validation.
- Deployment.

Testing should be introduced from the early development phases rather than postponed until the end.

---

## 13. Important Engineering Principles

The following principles should guide implementation:

1. Excalidraw remains the underlying canvas engine.
2. AI services must be accessed through the backend.
3. The frontend must not directly call AI providers.
4. AI processing should be triggered by meaningful user actions, not every canvas update.
5. Selected content should be processed instead of unnecessarily transmitting the entire whiteboard.
6. Structured data and visual representations should complement each other.
7. Use deterministic algorithms for tasks that do not require generative AI.
8. Keep the backend modular without prematurely introducing microservices.
9. Keep request and response contracts explicit and validated.
10. AI-generated changes must be previewed and approved by the teacher.
11. Prefer editable Excalidraw elements over flattened generated images when practical.
12. Build and validate one complete workflow before expanding to all four modes.

---

## 14. Immediate Next Milestone

The immediate goal is not to build all four AI services.

It is to establish a working InkPilot workspace with a functional connection to Excalidraw.

### Acceptance criteria

- Teacher can draw using Excalidraw.
- Teacher can select the Equation, Text, Diagram or Prompt mode.
- InkPilot can retrieve the relevant scene elements.
- InkPilot can identify selected elements.
- InkPilot can export the selected region as an image.
- InkPilot can construct a mode-specific request.
- InkPilot can display a proposed AI result.
- Approved generated content can be added to the canvas.

Once this foundation works, the Equation workflow should be implemented end-to-end as the first AI capability.

---

## 15. Current Product Direction

InkPilot will be developed as a modular, AI-assisted educational whiteboard built on top of Excalidraw.

Its initial interaction model consists of four AI modes:

- Equation
- Text
- Diagram
- Prompt

The system will combine structured canvas information, visual understanding and specialized AI services to provide educational assistance.

The focus is on building a practical, reliable and teacher-controlled application rather than introducing unnecessary architectural complexity.

**Long-term direction: An educational whiteboard that understands what teachers create and helps them teach more effectively.**
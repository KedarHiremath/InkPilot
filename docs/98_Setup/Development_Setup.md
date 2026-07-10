# InkPilot - Development Setup Guide

This document explains how to set up the InkPilot frontend development environment.

---

# Prerequisites

Install the following software before cloning the repository.

## Git

Verify installation

```bash
git --version
```

---

## Node.js

Recommended Version

```
Node.js LTS v24.x
```

Current Development Version

```
Node.js v24.18.0
npm v11.16.0
```

Verify installation

```bash
node -v
npm -v
```

---

# Clone Repository

```bash
git clone <repository-url>
```

Move into the project directory

```bash
cd InkPilot
```

---

# Repository Structure

```
InkPilot/
│
├── docs/
├── frontend/
├── README.md
├── Context.md
└── .gitignore
```

---

# Frontend Setup

Move into the frontend directory

```bash
cd frontend
```

Install project dependencies

```bash
npm install
```

Run the development server

```bash
npm run dev
```

Open the application in your browser

```
http://localhost:5173
```

---

# Installed Frontend Dependencies

The project currently uses:

- React
- TypeScript
- Vite
- Excalidraw

To install Excalidraw manually:

```bash
npm install @excalidraw/excalidraw
```

---

# Useful Frontend Commands

Install dependencies

```bash
npm install
```

Run development server

```bash
npm run dev
```

Build production bundle

```bash
npm run build
```

Preview production build

```bash
npm run preview
```

Run ESLint

```bash
npm run lint
```

---

# Git Commands

Check repository status

```bash
git status
```

Stage all changes

```bash
git add .
```

Commit changes

```bash
git commit -m "<message>"
```

Pull latest changes

```bash
git pull
```

Push commits

```bash
git push
```

---

# Cleaning Installation

Delete installed packages

PowerShell

```powershell
Remove-Item -Recurse -Force node_modules
```

Install again

```bash
npm install
```

---

# Notes

- The frontend is initialized using **Vite** with **React + TypeScript**.
- Excalidraw is integrated as an external dependency via npm.
- Development has been verified on Microsoft Edge.
- Firefox may currently exhibit a canvas rendering issue (`Canvas exceeds max size`) with the current environment.
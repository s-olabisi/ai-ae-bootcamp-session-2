# Coding Guidelines

## Purpose

This document describes the coding style and quality principles that contributors should follow when writing code for this project. It is meant to complement the [Functional Requirements](./functional-requirements.md), [UI Guidelines](./ui-guidelines.md), and [Testing Guidelines](./testing-guidelines.md) by focusing specifically on how code should be written, organized, and maintained.

## General Formatting

Code in this project should be easy to read at a glance. Use consistent indentation (2 spaces for JavaScript/JSX), and keep line lengths reasonable so code doesn't require horizontal scrolling to review. Favor small, focused functions and components over large ones that try to do too much — a function or component that handles a single responsibility is easier to test, reason about, and reuse. Keep files organized so that related logic lives together: frontend components live under `packages/frontend/src/`, and backend logic lives under `packages/backend/src/`. When a file grows large enough that it's hard to navigate, that's usually a signal it should be split into smaller modules.

Consistent naming matters as much as consistent spacing. Use descriptive, intention-revealing names for variables, functions, and components (e.g., `getTaskById` rather than `get1`), and follow the casing conventions already used in the codebase — `camelCase` for variables and functions, `PascalCase` for React components and classes.

## Import Organization

Keep imports grouped and ordered so it's easy to tell where a dependency comes from:

1. External/third-party packages (e.g., `react`, `express`, `axios`)
2. Internal modules from other parts of the project (e.g., shared utilities, API clients)
3. Relative imports from the same feature or component folder (e.g., `./TaskList`, `../styles/App.css`)

Avoid deep or fragile relative import chains (`../../../../utils`) where possible — if imports become hard to trace, it may indicate the code should be reorganized. Only import what is actually used, and remove unused imports promptly, since they add noise and can hide real dependency issues.

## Linter Usage

The frontend uses the `react-app` ESLint configuration (via Create React App's `eslintConfig` in `packages/frontend/package.json`), which enforces sensible defaults for React and JavaScript code, including catching unused variables, invalid hooks usage, and common bugs. Run the frontend locally or via `npm test` to surface lint warnings, and treat them as issues to fix rather than ignore.

The backend does not currently have a dedicated linter configured. Until one is added, backend contributors should hold code to the same standard the frontend linter enforces: no unused variables or imports, consistent style, and no obvious anti-patterns. If a linter is introduced for the backend in the future, it should be documented here and wired into the root `npm test` workflow.

## Best Practices

### Don't Repeat Yourself (DRY)
If the same logic, validation, or UI markup appears in more than one place, extract it into a shared function, hook, or component instead of copying it. Duplication makes bugs more likely, since a fix applied in one place can easily be missed in another. At the same time, avoid abstracting too early — a small amount of duplication is often better than a premature or overly generic abstraction that's harder to understand.

### Keep Functions and Components Focused
Each function should do one thing well. Each React component should be responsible for one piece of UI or behavior. When a function or component starts handling multiple unrelated concerns (e.g., fetching data, formatting it, and rendering it, all in one place), consider splitting it into smaller, composable pieces.

### Fail Clearly
Handle errors at the boundaries where they matter — API requests, form submissions, and I/O operations — rather than scattering defensive checks throughout the codebase. Error messages and API responses should be clear enough to help diagnose the problem without exposing sensitive internal details.

### Write Self-Documenting Code First
Prefer clear naming and simple structure over relying on comments to explain confusing code. Add comments only where the "why" behind a decision isn't obvious from the code itself, rather than restating what the code already says.

### Consistency Over Personal Preference
When working in an existing file or module, match its existing style and patterns rather than introducing a new approach. Consistency across the codebase makes it easier for anyone to jump into any file and understand what's going on.

## Notes

These guidelines will evolve as the project's tooling (including a possible backend linter and formatter) is introduced during the bootcamp.

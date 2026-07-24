# Testing Guidelines

## Purpose

Define the core testing principles for the application.

## Principles

### Test the Right Level
- Use Jest to test individual functions and React components in isolation.
- Use Jest + Supertest for integration tests that exercise backend API endpoints with real HTTP requests.
- Use Playwright for end-to-end (E2E) tests that cover complete UI workflows through browser automation.

### Keep Tests Clear
- Write tests that are easy to read and explain the behavior they cover.
- Use descriptive test names that reflect the scenario being validated.
- Keep each test focused on a single behavior when possible.

### Make Tests Reliable
- Avoid brittle assertions that depend on implementation details.
- Keep tests independent from one another.
- Use stable test data and deterministic setup where possible.
- Use setup and teardown hooks so tests succeed on multiple runs.

### Cover User-Facing Behavior
- Verify task creation, editing, due dates, and sorting behavior through tests.
- Confirm the UI and API behave as expected from the user's perspective.
- Add regression tests when fixing bugs or changing behavior.
- All new features should include appropriate tests.

### Maintain Fast Feedback
- Keep unit tests fast and lightweight.
- Limit slower end-to-end coverage to essential workflows.
- Run the smallest useful test set for the change being made.

### Testing Conventions
- Always use environment variables with sensible defaults for port configuration.
- Use one browser only for Playwright tests.
- Use the Page Object Model (POM) pattern for Playwright tests to keep them maintainable.
- Limit E2E tests to 5-8 critical user journeys, focusing on happy paths and key edge cases instead of exhaustive coverage.
- Write tests to follow best practices and remain maintainable over time.

## Notes

Update these guidelines as the testing strategy evolves during the bootcamp.

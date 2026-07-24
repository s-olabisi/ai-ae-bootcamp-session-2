const { test, expect } = require('@playwright/test');
const { TasksPage } = require('./pages/tasks-page');

const uniqueName = (prefix, testInfo) => `${prefix}-${testInfo.workerIndex}-${Date.now()}`;

test.describe('Task workflow', () => {
  test.beforeEach(async ({ page }) => {
    const tasksPage = new TasksPage(page);
    await tasksPage.goto();
  });

  test('creates a task with due date', async ({ page }, testInfo) => {
    const tasksPage = new TasksPage(page);
    const title = uniqueName('e2e-create', testInfo);

    await tasksPage.addTask(title, '2026-08-12');
    await tasksPage.expectDueDate(title, '2026-08-12');
  });

  test('edits an existing task', async ({ page }, testInfo) => {
    const tasksPage = new TasksPage(page);
    const originalTitle = uniqueName('e2e-edit-original', testInfo);
    const updatedTitle = uniqueName('e2e-edit-updated', testInfo);

    await tasksPage.addTask(originalTitle, '2026-08-20');
    await tasksPage.editTask(originalTitle, updatedTitle, '2026-08-25');
    await tasksPage.expectDueDate(updatedTitle, '2026-08-25');
  });

  test('deletes a created task', async ({ page }, testInfo) => {
    const tasksPage = new TasksPage(page);
    const title = uniqueName('e2e-delete', testInfo);

    await tasksPage.addTask(title, '2026-09-03');
    await tasksPage.deleteTask(title);
  });

  test('keeps predictable due-date sort order', async ({ page }, testInfo) => {
    const tasksPage = new TasksPage(page);
    const earlyTask = uniqueName('e2e-sort-early', testInfo);
    const lateTask = uniqueName('e2e-sort-late', testInfo);

    await tasksPage.addTask(lateTask, '2026-12-01');
    await tasksPage.addTask(earlyTask, '2026-07-26');

    const titles = await tasksPage.readTaskTitles();
    const earlyIndex = titles.indexOf(earlyTask);
    const lateIndex = titles.indexOf(lateTask);

    expect(earlyIndex).toBeGreaterThanOrEqual(0);
    expect(lateIndex).toBeGreaterThanOrEqual(0);
    expect(earlyIndex).toBeLessThan(lateIndex);
  });
});

const { expect } = require('@playwright/test');

class TasksPage {
  constructor(page) {
    this.page = page;
    this.titleInput = page.getByLabel('Task title');
    this.dueDateInput = page.getByLabel('Due date');
    this.submitButton = page.getByRole('button', { name: 'Add task' });
  }

  async goto() {
    await this.page.goto('/');
    await expect(this.page.getByRole('heading', { name: 'Tasks', exact: true })).toBeVisible();
  }

  taskCard(title) {
    return this.page.locator('.task-card').filter({
      has: this.page.getByRole('heading', { name: title }),
    });
  }

  async addTask(title, dueDate) {
    await this.titleInput.fill(title);
    await this.dueDateInput.fill(dueDate);
    await this.submitButton.click();
    await expect(this.taskCard(title)).toBeVisible();
  }

  async editTask(currentTitle, nextTitle, nextDueDate) {
    const card = this.taskCard(currentTitle);
    await card.getByRole('button', { name: 'Edit' }).click();

    await this.titleInput.fill(nextTitle);
    await this.dueDateInput.fill(nextDueDate);
    await this.page.getByRole('button', { name: 'Save changes' }).click();

    await expect(this.taskCard(nextTitle)).toBeVisible();
  }

  async deleteTask(title) {
    const card = this.taskCard(title);
    await card.getByRole('button', { name: 'Delete' }).click();
    await expect(this.taskCard(title)).toHaveCount(0);
  }

  async expectDueDate(title, dueDateText) {
    await expect(this.taskCard(title)).toContainText(`Due date: ${dueDateText}`);
  }

  async readTaskTitles() {
    return this.page.locator('.task-card h3').allTextContents();
  }
}

module.exports = { TasksPage };

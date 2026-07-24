import React, { act } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

const jsonResponse = (body, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
});

describe('App component', () => {
  let fetchMock;
  let consoleErrorSpy;

  beforeEach(() => {
    fetchMock = jest.fn();
    global.fetch = fetchMock;
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
    jest.restoreAllMocks();
  });

  test('loads and displays tasks', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse([
        { id: 1, title: 'Prepare release notes', due_date: '2026-07-28' },
        { id: 2, title: 'Review implementation', due_date: null },
      ])
    );

    render(<App />);

    expect(screen.getByText('Loading tasks...')).toBeInTheDocument();

    expect(await screen.findByText('Prepare release notes')).toBeInTheDocument();
    expect(screen.getByText('2026-07-28')).toBeInTheDocument();
    expect(screen.getByText('No due date')).toBeInTheDocument();
  });

  test('adds a new task and refreshes the list', async () => {
    const user = userEvent.setup();

    fetchMock
      .mockResolvedValueOnce(jsonResponse([]))
      .mockResolvedValueOnce(jsonResponse({ id: 3, title: 'Write tests', due_date: '2026-08-05' }, 201))
      .mockResolvedValueOnce(
        jsonResponse([{ id: 3, title: 'Write tests', due_date: '2026-08-05' }])
      );

    render(<App />);

    await screen.findByText('No tasks yet. Add your first one above.');

    await act(async () => {
      await user.type(screen.getByLabelText('Task title'), 'Write tests');
      await user.type(screen.getByLabelText('Due date'), '2026-08-05');
    });
    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Add task' }));
    });

    expect(await screen.findByText('Write tests')).toBeInTheDocument();
    expect(screen.getByText('2026-08-05')).toBeInTheDocument();
  });

  test('edits an existing task', async () => {
    const user = userEvent.setup();

    fetchMock
      .mockResolvedValueOnce(jsonResponse([{ id: 1, title: 'Original task', due_date: '2026-08-01' }]))
      .mockResolvedValueOnce(jsonResponse({ id: 1, title: 'Updated task', due_date: '2026-08-10' }))
      .mockResolvedValueOnce(jsonResponse([{ id: 1, title: 'Updated task', due_date: '2026-08-10' }]));

    render(<App />);

    await screen.findByText('Original task');
    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Edit' }));
    });

    const titleInput = screen.getByLabelText('Task title');
    const dueDateInput = screen.getByLabelText('Due date');

    await act(async () => {
      await user.clear(titleInput);
      await user.type(titleInput, 'Updated task');
      await user.clear(dueDateInput);
      await user.type(dueDateInput, '2026-08-10');
    });
    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Save changes' }));
    });

    expect(await screen.findByText('Updated task')).toBeInTheDocument();
    expect(screen.getByText('2026-08-10')).toBeInTheDocument();
  });

  test('deletes a task', async () => {
    const user = userEvent.setup();

    fetchMock
      .mockResolvedValueOnce(jsonResponse([{ id: 1, title: 'Delete me', due_date: null }]))
      .mockResolvedValueOnce(jsonResponse({ message: 'Task deleted successfully', id: 1 }))
      .mockResolvedValueOnce(jsonResponse([]));

    render(<App />);

    await screen.findByText('Delete me');
    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Delete' }));
    });

    expect(await screen.findByText('No tasks yet. Add your first one above.')).toBeInTheDocument();
  });

  test('shows an error message when the API fails', async () => {
    fetchMock.mockResolvedValueOnce({ ok: false, status: 500, json: async () => ({}) });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/Failed to load tasks/)).toBeInTheDocument();
    });
  });
});

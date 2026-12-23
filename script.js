const STATUS_ORDER = ['todo', 'in-progress', 'done'];
const STORAGE_KEY = 'taskflow_kanban_tasks_week3';
const SAMPLE_API_URL = 'https://jsonplaceholder.typicode.com/todos?_limit=5';

const board = document.getElementById('board') || document.querySelector('main');
const taskForm = document.getElementById('taskForm') || document.getElementById('add-task-form');
const titleInput = document.getElementById('taskTitle') || document.getElementById('task-title');
const priorityInput = document.getElementById('taskPriority') || document.getElementById('task-priority');
const resetBtn = document.getElementById('resetDemoBtn');
const taskModal = document.getElementById('taskModal');
const searchInput = document.getElementById('searchInput') || document.getElementById('search-input');
const importBtn = document.getElementById('importTasksBtn') || document.getElementById('import-btn');
const statusEl = document.getElementById('statusMessage') || document.getElementById('status-message');
let activePriority = 'all';
let searchQuery = '';
let tasks = loadTasks();
let draggedTaskId = null;

function setStatus(message, type = 'info') {
  if (!statusEl) return;
  statusEl.textContent = message;
  statusEl.classList.remove('status-error', 'status-success');
  if (type === 'error') statusEl.classList.add('status-error');
  if (type === 'success') statusEl.classList.add('status-success');
}

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    setStatus('Saved tasks could not be loaded because the stored data is invalid.', 'error');
  } catch (error) {
    console.error('Unable to load saved tasks.', error);
    setStatus('Unable to load tasks from browser storage.', 'error');
  }
  return [];
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch (error) {
    console.error('Unable to save tasks.', error);
    setStatus('Unable to save tasks in browser storage.', 'error');
    return false;
  }
}

function createCard(task) {
  const idx = STATUS_ORDER.indexOf(task.status);
  const article = document.createElement('article');
  article.className = 'task-card glass-card rounded-xl p-4 space-y-3';
  article.dataset.id = String(task.id);
  article.draggable = true;
  article.setAttribute('role', 'listitem');

  const title = document.createElement('h3');
  title.className = 'task-title text-sm font-semibold text-slate-100 cursor-text';
  title.textContent = task.title;
  title.title = 'Double-click to edit';
  title.tabIndex = 0;
  title.setAttribute('aria-label', `Edit task: ${task.title}`);

  const footer = document.createElement('div');
  footer.className = 'flex items-center justify-between gap-2';

  const badge = document.createElement('span');
  const priorityClass = task.priority === 'medium' ? 'med' : task.priority;
  badge.className = `priority priority-${priorityClass} text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize`;
  badge.textContent = task.priority;

  const actions = document.createElement('div');
  actions.className = 'flex items-center gap-1';

  const leftBtn = document.createElement('button');
  leftBtn.type = 'button';
  leftBtn.dataset.action = 'move-left';
  leftBtn.dataset.id = String(task.id);
  leftBtn.textContent = '←';
  leftBtn.setAttribute('aria-label', `Move "${task.title}" to ${STATUS_ORDER[Math.max(0, idx - 1)]}`);
  leftBtn.disabled = idx <= 0;
  leftBtn.className = 'px-2 py-1 rounded bg-slate-800 text-slate-200 disabled:opacity-35';

  const rightBtn = document.createElement('button');
  rightBtn.type = 'button';
  rightBtn.dataset.action = 'move-right';
  rightBtn.dataset.id = String(task.id);
  rightBtn.textContent = '→';
  rightBtn.setAttribute('aria-label', `Move "${task.title}" to ${STATUS_ORDER[Math.min(STATUS_ORDER.length - 1, idx + 1)]}`);
  rightBtn.disabled = idx >= STATUS_ORDER.length - 1;
  rightBtn.className = 'px-2 py-1 rounded bg-slate-800 text-slate-200 disabled:opacity-35';

  const delBtn = document.createElement('button');
  delBtn.type = 'button';
  delBtn.dataset.action = 'delete';
  delBtn.dataset.id = String(task.id);
  delBtn.textContent = '×';
  delBtn.setAttribute('aria-label', `Delete "${task.title}"`);
  delBtn.className = 'px-2 py-1 rounded bg-rose-950/70 text-rose-200';

  actions.append(leftBtn, rightBtn, delBtn);
  footer.append(badge, actions);
  article.append(title, footer);
  return article;
}

function updateStats(visibleTasks) {
  const total = tasks.length;
  const inProgress = tasks.filter((t) => t.status === 'in-progress').length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const high = tasks.filter((t) => t.priority === 'high' && t.status !== 'done').length;
  const pct = total ? Math.round((done / total) * 100) : 0;

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = String(val);
  };

  setText('statTotal', total);
  setText('statInProgress', inProgress);
  setText('statCompleted', done);
  setText('statHigh', high);
  setText('progressPercent', `${pct}%`);
  setText('progressCaption', `${done} of ${total} tasks completed`);

  const bar = document.getElementById('progressBar');
  if (bar) bar.style.width = `${pct}%`;

  if (searchQuery.trim()) {
    setStatus(`Showing ${visibleTasks.length} of ${total} tasks matching "${searchQuery.trim()}".`);
  }
}

function render() {
  const query = searchQuery.trim().toLowerCase();
  const visibleTasks = tasks.filter((task) => {
    const matchesPriority = activePriority === 'all' || task.priority === activePriority;
    const searchableText = `${task.title} ${task.tag || ''} ${task.description || ''}`.toLowerCase();
    return matchesPriority && searchableText.includes(query);
  });

  for (const status of STATUS_ORDER) {
    const list = document.getElementById(`col-${status}`) || board?.querySelector(`.task-list[data-column="${status}"]`);
    if (!list) continue;

    const columnTasks = visibleTasks.filter((task) => task.status === status);
    list.innerHTML = '';
    for (const task of columnTasks) {
      list.appendChild(createCard(task));
    }

    const countEl = document.getElementById(`count-${status}`);
    if (countEl) countEl.textContent = String(columnTasks.length);
  }
  updateStats(visibleTasks);
}

function moveTask(id, delta) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;
  const nextIdx = STATUS_ORDER.indexOf(task.status) + delta;
  if (nextIdx < 0 || nextIdx >= STATUS_ORDER.length) return;
  const previousStatus = task.status;
  task.status = STATUS_ORDER[nextIdx];
  if (!saveTasks()) {
    task.status = previousStatus;
    render();
    return;
  }
  render();
  setStatus(`Moved "${task.title}" to ${task.status}.`, 'success');
}

function deleteTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;
  if (!window.confirm(`Delete "${task.title}"?`)) return;
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  render();
  setStatus(`Deleted "${task.title}".`);
}

async function importSampleTasks() {
  if (!importBtn) return;
  const originalLabel = importBtn.textContent;
  importBtn.disabled = true;
  importBtn.textContent = 'Importing...';
  setStatus('Importing sample tasks...');

  try {
    const response = await fetch(SAMPLE_API_URL);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error('Invalid API payload');
    }

    const imported = data.map((item, index) => ({
      id: Date.now() + index,
      title: String(item.title || 'Untitled task'),
      priority: 'medium',
      status: item.completed ? 'done' : 'todo'
    }));

    tasks = [...tasks, ...imported];
    if (!saveTasks()) return;
    render();
    setStatus(`Imported ${imported.length} sample tasks.`, 'success');
  } catch (error) {
    console.error('Unable to import sample tasks.', error);
    setStatus('Could not import sample tasks. Check your internet connection and try again.', 'error');
  } finally {
    importBtn.disabled = false;
    importBtn.textContent = originalLabel;
  }
}

taskForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = titleInput?.value.trim() || '';
  if (!title) return;

  tasks.push({
    id: Date.now(),
    title,
    priority: (priorityInput?.value || 'medium').toLowerCase(),
    status: 'todo'
  });

  if (titleInput) titleInput.value = '';
  saveTasks();
  render();
  closeTaskModal();
});

function openTaskModal() {
  if (!taskModal) return;
  taskModal.classList.remove('hidden');
  taskModal.classList.add('flex');
  titleInput?.focus();
}

function closeTaskModal() {
  if (!taskModal) return;
  taskModal.classList.add('hidden');
  taskModal.classList.remove('flex');
  taskForm?.reset();
}

document.querySelectorAll('[data-open-modal="new"]').forEach((button) => {
  button.addEventListener('click', openTaskModal);
});

document.getElementById('closeModalBtn')?.addEventListener('click', closeTaskModal);
document.getElementById('cancelModalBtn')?.addEventListener('click', closeTaskModal);
taskModal?.addEventListener('click', (event) => {
  if (event.target === taskModal) closeTaskModal();
});

searchInput?.addEventListener('input', (event) => {
  searchQuery = event.target.value.trim().toLowerCase();
  if (!searchQuery) setStatus('');
  render();
});

importBtn?.addEventListener('click', importSampleTasks);

document.getElementById('priorityFilters')?.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-priority]');
  if (!button) return;

  activePriority = button.dataset.priority.toLowerCase();
  document.querySelectorAll('#priorityFilters [data-priority]').forEach((filter) => {
    const isActive = filter === button;
    filter.classList.toggle('bg-indigo-500/25', isActive);
    filter.classList.toggle('text-indigo-200', isActive);
    filter.classList.toggle('border-indigo-400/40', isActive);
    filter.classList.toggle('text-slate-400', !isActive);
    filter.classList.toggle('border-transparent', !isActive);
  });
  render();
});

board?.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const id = Number(btn.dataset.id);
  if (btn.dataset.action === 'move-left') moveTask(id, -1);
  if (btn.dataset.action === 'move-right') moveTask(id, 1);
  if (btn.dataset.action === 'delete') deleteTask(id);
});

board?.addEventListener('dragstart', (event) => {
  const card = event.target.closest('.task-card');
  if (!card) return;

  draggedTaskId = Number(card.dataset.id);
  card.classList.add('dragging');

  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', String(draggedTaskId));
  }
});

board?.addEventListener('dragover', (event) => {
  const list = event.target.closest('.task-list');
  if (!list) return;

  event.preventDefault();
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';

  board.querySelectorAll('.task-list.drag-over').forEach((other) => {
    if (other !== list) other.classList.remove('drag-over');
  });
  list.classList.add('drag-over');
});

board?.addEventListener('dragleave', (event) => {
  const list = event.target.closest('.task-list');
  if (list && !list.contains(event.relatedTarget)) {
    list.classList.remove('drag-over');
  }
});

board?.addEventListener('drop', (event) => {
  const list = event.target.closest('.task-list');
  if (!list) return;

  event.preventDefault();
  const rawId = event.dataTransfer?.getData('text/plain');
  const id = rawId ? Number(rawId) : draggedTaskId;
  const targetStatus = list.dataset.column;
  const task = tasks.find((item) => item.id === id);

  board.querySelectorAll('.task-list.drag-over').forEach((item) => {
    item.classList.remove('drag-over');
  });
  draggedTaskId = null;

  if (task && STATUS_ORDER.includes(targetStatus) && task.status !== targetStatus) {
    const previousStatus = task.status;
    task.status = targetStatus;
    if (!saveTasks()) {
      task.status = previousStatus;
      render();
      return;
    }
    render();
    setStatus(`Moved "${task.title}" to ${targetStatus}.`, 'success');
  }
});

board?.addEventListener('dragend', () => {
  draggedTaskId = null;
  board.querySelectorAll('.task-list.drag-over').forEach((item) => {
    item.classList.remove('drag-over');
  });
  board.querySelectorAll('.task-card.dragging').forEach((card) => {
    card.classList.remove('dragging');
  });
});

function editTaskTitle(titleEl) {
  const card = titleEl.closest('.task-card');
  const task = tasks.find((t) => t.id === Number(card?.dataset.id));
  if (!task) return;

  const input = document.createElement('input');
  input.type = 'text';
  input.value = task.title;
  input.className = 'task-edit-input w-full px-2 py-1 rounded bg-slate-950 text-white border border-indigo-400 text-sm';
  input.setAttribute('aria-label', `Edit task title: ${task.title}`);
  titleEl.replaceWith(input);
  input.focus();
  input.select();

  let done = false;
  const finish = (save) => {
    if (done) return;
    done = true;
    const next = input.value.trim();
    if (save && next) {
      task.title = next;
      saveTasks();
    } else if (save) {
      render();
      setStatus('Task title cannot be empty.', 'error');
      return;
    }
    render();
  };

  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') { ev.preventDefault(); finish(true); }
    if (ev.key === 'Escape') finish(false);
  });
  input.addEventListener('blur', () => finish(true));
}

board?.addEventListener('dblclick', (e) => {
  const titleEl = e.target.closest('.task-title');
  if (titleEl) editTaskTitle(titleEl);
});

board?.addEventListener('keydown', (event) => {
  const titleEl = event.target.closest('.task-title');
  if (!titleEl || (event.key !== 'Enter' && event.key !== ' ')) return;
  event.preventDefault();
  editTaskTitle(titleEl);
});

resetBtn?.addEventListener('click', () => {
  tasks = [];
  searchQuery = '';
  activePriority = 'all';
  if (searchInput) searchInput.value = '';
  document.querySelector('#priorityFilters [data-priority="all"]')?.click();
  const saved = saveTasks();
  render();
  if (saved) setStatus('Board cleared. Click "Import sample tasks" to load demo items.');
});

render();
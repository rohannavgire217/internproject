const STATUS_ORDER = ['todo', 'in-progress', 'done'];
const STORAGE_KEY = 'taskflow_week2_tasks';

let tasks = loadInitialTasks();

const board = document.getElementById('board') || document.querySelector('main');
const taskForm = document.getElementById('taskForm') || document.getElementById('add-task-form');
const titleInput = document.getElementById('taskTitle') || document.getElementById('task-title');
const priorityInput = document.getElementById('taskPriority') || document.getElementById('task-priority');
const resetBtn = document.getElementById('resetDemoBtn');
const taskModal = document.getElementById('taskModal');
let activePriority = 'all';
let searchQuery = '';

function defaultTasks() {
  return [
    { id: 1, title: 'Set up project folder', priority: 'low', status: 'todo' },
    { id: 2, title: 'Write API schema notes', priority: 'medium', status: 'todo' },
    { id: 3, title: 'Fix mobile nav spacing', priority: 'high', status: 'todo' },
    { id: 4, title: 'Build static Kanban grid', priority: 'high', status: 'in-progress' },
    { id: 5, title: 'Style priority badges', priority: 'medium', status: 'in-progress' },
    { id: 6, title: 'Initialize Git repository', priority: 'low', status: 'done' }
  ];
}

function loadInitialTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (Array.isArray(saved) && saved.length > 0) return saved;
  } catch (_) {
    // Fall back to sample tasks if storage is unreadable
  }
  return defaultTasks();
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function createCard(task) {
  const idx = STATUS_ORDER.indexOf(task.status);
  const article = document.createElement('article');
  article.className = 'task-card glass-card rounded-xl p-4 space-y-3';
  article.dataset.id = String(task.id);

  const title = document.createElement('h3');
  title.className = 'task-title text-sm font-semibold text-slate-100 cursor-text';
  title.textContent = task.title;
  title.title = 'Double-click to edit';

  const footer = document.createElement('div');
  footer.className = 'flex items-center justify-between gap-2';

  const badge = document.createElement('span');
  badge.className = `priority priority-${task.priority} text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize`;
  badge.textContent = task.priority;

  const actions = document.createElement('div');
  actions.className = 'flex items-center gap-1';

  const leftBtn = document.createElement('button');
  leftBtn.type = 'button';
  leftBtn.dataset.action = 'move-left';
  leftBtn.dataset.id = String(task.id);
  leftBtn.textContent = '←';
  leftBtn.disabled = idx <= 0;
  leftBtn.className = 'px-2 py-1 rounded bg-slate-800 text-slate-200 disabled:opacity-35';

  const rightBtn = document.createElement('button');
  rightBtn.type = 'button';
  rightBtn.dataset.action = 'move-right';
  rightBtn.dataset.id = String(task.id);
  rightBtn.textContent = '→';
  rightBtn.disabled = idx >= STATUS_ORDER.length - 1;
  rightBtn.className = 'px-2 py-1 rounded bg-slate-800 text-slate-200 disabled:opacity-35';

  const delBtn = document.createElement('button');
  delBtn.type = 'button';
  delBtn.dataset.action = 'delete';
  delBtn.dataset.id = String(task.id);
  delBtn.textContent = '×';
  delBtn.className = 'px-2 py-1 rounded bg-rose-950/70 text-rose-200';

  actions.append(leftBtn, rightBtn, delBtn);
  footer.append(badge, actions);
  article.append(title, footer);
  return article;
}

function updateStats() {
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
}

function render() {
  for (const status of STATUS_ORDER) {
    const list = document.getElementById(`col-${status}`) || board?.querySelector(`.task-list[data-column="${status}"]`);
    if (!list) continue;

    const columnTasks = tasks.filter((task) => {
      const matchesStatus = task.status === status;
      const matchesPriority = activePriority === 'all' || task.priority === activePriority;
      const searchableText = `${task.title} ${task.tag || ''} ${task.description || ''}`.toLowerCase();
      return matchesStatus && matchesPriority && searchableText.includes(searchQuery);
    });
    list.innerHTML = '';
    for (const task of columnTasks) {
      list.appendChild(createCard(task));
    }

    const countEl = document.getElementById(`count-${status}`);
    if (countEl) countEl.textContent = String(columnTasks.length);
  }
  updateStats();
  saveTasks();
}

function moveTask(id, delta) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;
  const nextIdx = STATUS_ORDER.indexOf(task.status) + delta;
  if (nextIdx < 0 || nextIdx >= STATUS_ORDER.length) return;
  task.status = STATUS_ORDER[nextIdx];
  render();
}

function deleteTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;
  if (!window.confirm(`Delete "${task.title}"?`)) return;
  tasks = tasks.filter((t) => t.id !== id);
  render();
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

document.getElementById('searchInput')?.addEventListener('input', (event) => {
  searchQuery = event.target.value.trim().toLowerCase();
  render();
});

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

board?.addEventListener('dblclick', (e) => {
  const titleEl = e.target.closest('.task-title');
  if (!titleEl) return;
  const card = titleEl.closest('.task-card');
  const task = tasks.find((t) => t.id === Number(card?.dataset.id));
  if (!task) return;

  const input = document.createElement('input');
  input.type = 'text';
  input.value = task.title;
  input.className = 'w-full px-2 py-1 rounded bg-slate-950 text-white border border-indigo-400 text-sm';
  titleEl.replaceWith(input);
  input.focus();
  input.select();

  let done = false;
  const finish = (save) => {
    if (done) return;
    done = true;
    const next = input.value.trim();
    if (save && next) task.title = next;
    render();
  };

  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') { ev.preventDefault(); finish(true); }
    if (ev.key === 'Escape') finish(false);
  });
  input.addEventListener('blur', () => finish(true));
});

resetBtn?.addEventListener('click', () => {
  tasks = defaultTasks();
  render();
});

render();
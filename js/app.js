/**
 * EMS — Employee Management System
 * Single-page application controller
 * Vanilla JS — no external dependencies
 */

'use strict';

/* ════════════════════════════════════════════════════════════════
   CONFIG
   ════════════════════════════════════════════════════════════════ */
const API = {
  AUTH:      'api/auth.php',
  EMPLOYEES: 'api/employees.php',
};

/* ════════════════════════════════════════════════════════════════
   VIEW ROUTER
   ════════════════════════════════════════════════════════════════ */
function showView(name) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const el = document.getElementById('view-' + name);
  if (el) el.classList.add('active');
}

/* ════════════════════════════════════════════════════════════════
   HTTP API LAYER
   ════════════════════════════════════════════════════════════════ */
const http = {
  async request(method, url, body = null) {
    const opts = {
      method,
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    };
    if (body !== null) opts.body = JSON.stringify(body);

    const res  = await fetch(url, opts);
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const err     = new Error(data.message || `HTTP ${res.status}`);
      err.status    = res.status;
      err.code      = data.code  || 'UNKNOWN';
      err.data      = data;
      throw err;
    }
    return data;
  },

  get(url)          { return this.request('GET',    url); },
  post(url, body)   { return this.request('POST',   url, body); },
  put(url, body)    { return this.request('PUT',    url, body); },
  delete(url)       { return this.request('DELETE', url); },
};

/* ════════════════════════════════════════════════════════════════
   TOAST NOTIFICATIONS
   ════════════════════════════════════════════════════════════════ */
const Toast = (() => {
  const container = () => document.getElementById('toast-container');

  function show(message, type = 'info', duration = 4000) {
    const icons = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ' };
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.innerHTML = `<span class="toast-icon">${icons[type] || 'ℹ'}</span><span>${message}</span>`;

    const c = container();
    if (c) c.appendChild(el);

    setTimeout(() => {
      el.classList.add('out');
      el.addEventListener('animationend', () => el.remove(), { once: true });
    }, duration);
  }

  return { show,
    success: m => show(m, 'success'),
    error:   m => show(m, 'error'),
    warning: m => show(m, 'warning'),
    info:    m => show(m, 'info'),
  };
})();

/* ════════════════════════════════════════════════════════════════
   UI HELPERS
   ════════════════════════════════════════════════════════════════ */
function showAlert(alertId, msgId, message, show = true) {
  const el  = document.getElementById(alertId);
  const msg = document.getElementById(msgId);
  if (!el) return;
  if (show) {
    msg.textContent = message;
    el.classList.remove('hidden');
  } else {
    el.classList.add('hidden');
  }
}

function setLoading(btnId, loading) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  if (loading) {
    btn.dataset.origText = btn.textContent;
    btn.classList.add('btn-loading');
    btn.disabled = true;
  } else {
    btn.classList.remove('btn-loading');
    btn.disabled = false;
    if (btn.dataset.origText) btn.textContent = btn.dataset.origText;
  }
}

function formatSalary(val) {
  if (val === null || val === undefined || val === '') return null;
  return '$' + Number(val).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

function formatDate(val) {
  if (!val) return '—';
  return val.slice(0, 10);
}

function getInitials(name) {
  return (name || 'U').split(' ').map(p => p[0]).join('').toUpperCase().slice(0, 2);
}

/* Password strength meter */
function updatePwStrength(password) {
  const bars   = [1, 2, 3, 4].map(i => document.getElementById('pb' + i));
  const label  = document.getElementById('pw-label');
  if (!bars[0]) return;

  let score = 0;
  if (password.length >= 8)              score++;
  if (/[A-Z]/.test(password))           score++;
  if (/[0-9]/.test(password))           score++;
  if (/[^a-zA-Z0-9]/.test(password))    score++;

  const levels = ['', 'weak', 'fair', 'good', 'strong'];
  const labels = ['Enter a password', 'Weak', 'Fair', 'Good', 'Strong'];
  const level  = password.length === 0 ? 0 : Math.max(1, score);

  bars.forEach((b, i) => {
    b.className = 'pw-bar' + (i < level ? ' ' + levels[level] : '');
  });
  if (label) label.textContent = labels[level];
}

/* Toggle password visibility */
function bindTogglePassword() {
  document.querySelectorAll('.toggle-pwd').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.target);
      if (!input) return;
      input.type = input.type === 'password' ? 'text' : 'password';
    });
  });
}

/* ════════════════════════════════════════════════════════════════
   AUTH MODULE
   ════════════════════════════════════════════════════════════════ */
const Auth = (() => {
  let _user = null;

  function currentUser() { return _user; }

  function setUser(u) {
    _user = u;
    sessionStorage.setItem('ems_user', JSON.stringify(u));
  }

  function clearUser() {
    _user = null;
    sessionStorage.removeItem('ems_user');
  }

  async function checkSession() {
    const data = await http.get(`${API.AUTH}?action=check`);
    setUser(data.data);
    return data.data;
  }

  async function signIn(identifier, password) {
    const data = await http.post(`${API.AUTH}?action=signin`, { identifier, password });
    setUser(data.data);
    return data.data;
  }

  async function signUp(username, email, password, role) {
    return await http.post(`${API.AUTH}?action=signup`, { username, email, password, role });
  }

  async function signOut() {
    await http.post(`${API.AUTH}?action=signout`, {});
    clearUser();
  }

  return { currentUser, signIn, signUp, signOut, checkSession };
})();

/* ════════════════════════════════════════════════════════════════
   EMPLOYEE MODULE
   ════════════════════════════════════════════════════════════════ */
const Employees = (() => {
  let _all        = [];
  let _filtered   = [];
  let _editingId  = null;
  let _deleteId   = null;
  let _deleteName = '';

  /* ── Load & render ────────────────────────────────────────── */
  async function load() {
    try {
      const data = await http.get(API.EMPLOYEES);
      _all      = data.data || [];
      _filtered = [..._all];
      renderTable(_filtered);
      updateStats(_all);
      populateDeptFilter(_all);
    } catch (err) {
      renderTableError(err.message);
      Toast.error('Failed to load employees: ' + err.message);
    }
  }

  function renderTable(list) {
    const tbody = document.getElementById('employee-tbody');
    const count = document.getElementById('table-count');
    if (!tbody) return;

    if (count) count.textContent = `${list.length} employee${list.length !== 1 ? 's' : ''}`;

    if (list.length === 0) {
      tbody.innerHTML = `
        <tr class="empty-row">
          <td colspan="7">
            <div class="empty-icon">👤</div>
            <div class="empty-text">No employees found</div>
            <div class="empty-sub">Try adjusting your search or add a new employee.</div>
          </td>
        </tr>`;
      return;
    }

    const user = Auth.currentUser();
    const isAdmin = user?.role === 'ADMIN';

    tbody.innerHTML = list.map(emp => {
      const salary  = emp.salary != null ? formatSalary(emp.salary) : null;
      const dept    = emp.department || '';
      return `
        <tr data-id="${emp.id}">
          <td>
            <div class="emp-name">${esc(emp.firstName)} ${esc(emp.lastName)}</div>
          </td>
          <td>${esc(emp.email)}</td>
          <td>
            ${dept
              ? `<span class="dept-badge">${esc(dept)}</span>`
              : `<span class="dept-badge none">—</span>`}
          </td>
          <td class="salary-cell${salary ? '' : ' none'}">${salary || '—'}</td>
          <td>${formatDate(emp.hireDate)}</td>
          <td>${formatDate(emp.createdAt)}</td>
          <td class="action-btns">
            <button class="btn btn-sm btn-edit js-edit" data-id="${emp.id}" title="Edit employee">Edit</button>
            ${isAdmin
              ? `<button class="btn btn-sm btn-danger js-delete" data-id="${emp.id}" data-name="${esc(emp.firstName)} ${esc(emp.lastName)}" title="Delete employee">Delete</button>`
              : ''}
          </td>
        </tr>`;
    }).join('');
  }

  function renderTableError(msg) {
    const tbody = document.getElementById('employee-tbody');
    const count = document.getElementById('table-count');
    if (count) count.textContent = '';
    if (tbody) tbody.innerHTML = `
      <tr class="empty-row">
        <td colspan="7">
          <div class="empty-icon">⚠</div>
          <div class="empty-text">Failed to load employees</div>
          <div class="empty-sub">${esc(msg)}</div>
        </td>
      </tr>`;
  }

  function updateStats(list) {
    const total = list.length;
    const depts = new Set(list.map(e => e.department).filter(Boolean)).size;
    const salaries = list.map(e => e.salary).filter(v => v !== null);
    const avgSalary = salaries.length
      ? Math.round(salaries.reduce((a, b) => a + b, 0) / salaries.length)
      : null;

    const thisYear = new Date().getFullYear();
    const hiredThisYear = list.filter(e => e.hireDate && e.hireDate.startsWith(String(thisYear))).length;

    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('stat-total',      total);
    set('stat-depts',      depts);
    set('stat-avg-salary', avgSalary ? formatSalary(avgSalary) : '—');
    set('stat-new',        hiredThisYear);
  }

  function populateDeptFilter(list) {
    const select = document.getElementById('dept-filter');
    const datalist = document.getElementById('dept-list');
    if (!select) return;

    const depts = [...new Set(list.map(e => e.department).filter(Boolean))].sort();

    const opts = depts.map(d => `<option value="${esc(d)}">${esc(d)}</option>`).join('');
    select.innerHTML = '<option value="">All Departments</option>' + opts;

    if (datalist) {
      datalist.innerHTML = depts.map(d => `<option value="${esc(d)}">`).join('');
    }
  }

  /* ── Filtering & search ───────────────────────────────────── */
  function applyFilter() {
    const q    = (document.getElementById('search-input')?.value || '').toLowerCase().trim();
    const dept = document.getElementById('dept-filter')?.value || '';

    _filtered = _all.filter(emp => {
      const fullName = (emp.firstName + ' ' + emp.lastName).toLowerCase();
      const matchQ   = !q || fullName.includes(q) || emp.email.toLowerCase().includes(q)
                           || (emp.department || '').toLowerCase().includes(q);
      const matchD   = !dept || emp.department === dept;
      return matchQ && matchD;
    });

    renderTable(_filtered);
    const count = document.getElementById('table-count');
    if (count) {
      count.textContent = q || dept
        ? `${_filtered.length} of ${_all.length} employees`
        : `${_all.length} employee${_all.length !== 1 ? 's' : ''}`;
    }
  }

  /* ── Modal: Add / Edit ────────────────────────────────────── */
  function openModal(emp = null) {
    _editingId = emp ? emp.id : null;

    const title  = document.getElementById('modal-title');
    const save   = document.getElementById('btn-modal-save');
    const form   = document.getElementById('form-employee');

    if (title) title.textContent = emp ? 'Edit Employee' : 'Add Employee';
    if (save)  save.textContent  = emp ? 'Update Employee' : 'Save Employee';

    form?.reset();
    showAlert('modal-alert', 'modal-alert-msg', '', false);

    if (emp) {
      setValue('emp-first-name', emp.firstName);
      setValue('emp-last-name',  emp.lastName);
      setValue('emp-email',      emp.email);
      setValue('emp-department', emp.department || '');
      setValue('emp-salary',     emp.salary != null ? emp.salary : '');
      setValue('emp-hire-date',  emp.hireDate || '');
    }

    document.getElementById('modal-overlay')?.classList.remove('hidden');
    setTimeout(() => document.getElementById('emp-first-name')?.focus(), 50);
  }

  function closeModal() {
    document.getElementById('modal-overlay')?.classList.add('hidden');
    _editingId = null;
  }

  function openDeleteModal(id, name) {
    _deleteId   = id;
    _deleteName = name;
    const msg = document.getElementById('delete-msg');
    if (msg) msg.textContent = `"${name}" will be permanently removed.`;
    document.getElementById('delete-overlay')?.classList.remove('hidden');
  }

  function closeDeleteModal() {
    document.getElementById('delete-overlay')?.classList.add('hidden');
    _deleteId   = null;
    _deleteName = '';
  }

  /* ── Form submission ──────────────────────────────────────── */
  async function handleFormSubmit(e) {
    e.preventDefault();
    showAlert('modal-alert', 'modal-alert-msg', '', false);

    const payload = {
      firstName:  document.getElementById('emp-first-name')?.value.trim() || '',
      lastName:   document.getElementById('emp-last-name')?.value.trim()  || '',
      email:      document.getElementById('emp-email')?.value.trim()      || '',
      department: document.getElementById('emp-department')?.value.trim() || '',
      salary:     document.getElementById('emp-salary')?.value            || '',
      hireDate:   document.getElementById('emp-hire-date')?.value         || '',
    };

    if (!payload.firstName || !payload.lastName || !payload.email) {
      showAlert('modal-alert', 'modal-alert-msg', 'First name, last name, and email are required.');
      return;
    }

    setLoading('btn-modal-save', true);

    try {
      if (_editingId) {
        await http.put(`${API.EMPLOYEES}?id=${_editingId}`, payload);
        Toast.success('Employee updated successfully.');
      } else {
        await http.post(API.EMPLOYEES, payload);
        Toast.success('Employee added successfully.');
      }
      closeModal();
      await load();
    } catch (err) {
      showAlert('modal-alert', 'modal-alert-msg', err.message || 'Save failed. Please try again.');
    } finally {
      setLoading('btn-modal-save', false);
    }
  }

  /* ── Delete confirm ───────────────────────────────────────── */
  async function confirmDelete() {
    if (!_deleteId) return;
    setLoading('btn-delete-confirm', true);

    try {
      await http.delete(`${API.EMPLOYEES}?id=${_deleteId}`);
      Toast.success(`"${_deleteName}" removed successfully.`);
      closeDeleteModal();
      await load();
    } catch (err) {
      closeDeleteModal();
      Toast.error(err.status === 403
        ? 'Access Denied: Only ADMIN users can delete employees.'
        : (err.message || 'Delete failed.'));
    } finally {
      setLoading('btn-delete-confirm', false);
    }
  }

  /* ── Table click delegation ───────────────────────────────── */
  function handleTableClick(e) {
    const editBtn   = e.target.closest('.js-edit');
    const deleteBtn = e.target.closest('.js-delete');

    if (editBtn) {
      const id  = parseInt(editBtn.dataset.id, 10);
      const emp = _all.find(x => x.id === id);
      if (emp) openModal(emp);
    }

    if (deleteBtn) {
      const id   = parseInt(deleteBtn.dataset.id, 10);
      const name = deleteBtn.dataset.name || 'this employee';
      openDeleteModal(id, name);
    }
  }

  return {
    load,
    handleFormSubmit,
    handleTableClick,
    applyFilter,
    openModal,
    closeModal,
    openDeleteModal,
    closeDeleteModal,
    confirmDelete,
  };
})();

/* ════════════════════════════════════════════════════════════════
   DASHBOARD MODULE
   ════════════════════════════════════════════════════════════════ */
const Dashboard = (() => {
  let _initialized = false;

  function init(user) {
    const uname  = document.getElementById('dash-username');
    const badge  = document.getElementById('dash-role-badge');
    const avatar = document.getElementById('dash-avatar');

    if (uname)  uname.textContent   = user.username;
    if (badge)  { badge.textContent = user.role; badge.dataset.role = user.role; }
    if (avatar) avatar.textContent  = getInitials(user.username);

    if (!_initialized) {
      _bindEvents();
      _initialized = true;
    }

    Employees.load();
  }

  function _bindEvents() {
    // Logout
    document.getElementById('btn-logout')
      ?.addEventListener('click', handleLogout);

    // Add employee button
    document.getElementById('btn-add-employee')
      ?.addEventListener('click', () => Employees.openModal());

    // Search
    document.getElementById('search-input')
      ?.addEventListener('input', Employees.applyFilter);

    // Department filter
    document.getElementById('dept-filter')
      ?.addEventListener('change', Employees.applyFilter);

    // Table row actions (event delegation)
    document.getElementById('employee-tbody')
      ?.addEventListener('click', Employees.handleTableClick);

    // Employee modal form submit
    document.getElementById('form-employee')
      ?.addEventListener('submit', Employees.handleFormSubmit);

    // Employee modal close buttons
    document.getElementById('btn-modal-close')
      ?.addEventListener('click', Employees.closeModal);
    document.getElementById('btn-modal-cancel')
      ?.addEventListener('click', Employees.closeModal);

    // Click outside modal to close
    document.getElementById('modal-overlay')
      ?.addEventListener('click', e => {
        if (e.target === document.getElementById('modal-overlay')) Employees.closeModal();
      });

    // Delete modal buttons
    document.getElementById('btn-delete-confirm')
      ?.addEventListener('click', Employees.confirmDelete);
    document.getElementById('btn-delete-cancel')
      ?.addEventListener('click', Employees.closeDeleteModal);

    // Click outside delete modal
    document.getElementById('delete-overlay')
      ?.addEventListener('click', e => {
        if (e.target === document.getElementById('delete-overlay')) Employees.closeDeleteModal();
      });

    // Close modals on Escape key
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        Employees.closeModal();
        Employees.closeDeleteModal();
      }
    });
  }

  return { init };
})();

/* ════════════════════════════════════════════════════════════════
   AUTH HANDLERS
   ════════════════════════════════════════════════════════════════ */
async function handleSignIn(e) {
  e.preventDefault();
  showAlert('signin-alert', 'signin-alert-msg', '', false);

  const identifier = document.getElementById('signin-identifier')?.value.trim() || '';
  const password   = document.getElementById('signin-password')?.value          || '';

  if (!identifier || !password) {
    showAlert('signin-alert', 'signin-alert-msg', 'Please enter your username/email and password.');
    return;
  }

  setLoading('btn-signin', true);

  try {
    const user = await Auth.signIn(identifier, password);
    document.getElementById('form-signin')?.reset();
    showWelcome(user);
  } catch (err) {
    const msg = err.status === 401
      ? 'Access Denied: Invalid username or password.'
      : (err.message || 'Sign-in failed. Please try again.');
    showAlert('signin-alert', 'signin-alert-msg', msg);
  } finally {
    setLoading('btn-signin', false);
  }
}

async function handleSignUp(e) {
  e.preventDefault();
  showAlert('signup-alert', 'signup-alert-msg', '', false);
  document.getElementById('signup-success')?.classList.add('hidden');

  const username = document.getElementById('signup-username')?.value.trim() || '';
  const email    = document.getElementById('signup-email')?.value.trim()    || '';
  const password = document.getElementById('signup-password')?.value        || '';
  const role     = document.getElementById('signup-role')?.value            || 'USER';

  if (!username || !email || !password) {
    showAlert('signup-alert', 'signup-alert-msg', 'All fields are required.');
    return;
  }

  setLoading('btn-signup', true);

  try {
    await Auth.signUp(username, email, password, role);

    document.getElementById('signup-success')?.classList.remove('hidden');
    document.getElementById('form-signup')?.reset();
    updatePwStrength('');

    setTimeout(() => {
      document.getElementById('panel-signup')?.classList.add('hidden');
      document.getElementById('panel-signin')?.classList.remove('hidden');
      document.getElementById('signup-success')?.classList.add('hidden');
    }, 2200);
  } catch (err) {
    const msg = err.status === 409
      ? 'Username or email is already taken.'
      : (err.message || 'Registration failed. Please try again.');
    showAlert('signup-alert', 'signup-alert-msg', msg);
  } finally {
    setLoading('btn-signup', false);
  }
}

async function handleLogout() {
  try {
    await Auth.signOut();
  } catch (_) { /* session already gone */ }

  // Reset dashboard for re-login without page refresh
  document.getElementById('search-input') && (document.getElementById('search-input').value = '');
  document.getElementById('dept-filter')  && (document.getElementById('dept-filter').value  = '');

  showView('auth');
  document.getElementById('panel-signup')?.classList.add('hidden');
  document.getElementById('panel-signin')?.classList.remove('hidden');
  showAlert('signin-alert', 'signin-alert-msg', '', false);
}

/* ════════════════════════════════════════════════════════════════
   WELCOME TRANSITION
   ════════════════════════════════════════════════════════════════ */
function showWelcome(user) {
  const uname = document.getElementById('welcome-username');
  const badge = document.getElementById('welcome-role-badge');
  const bar   = document.getElementById('progress-bar');

  if (uname) uname.textContent   = user.username;
  if (badge) { badge.textContent = user.role; badge.dataset.role = user.role; }

  showView('welcome');

  // Animate progress bar
  if (bar) requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = '100%'; }));

  const go = () => { Dashboard.init(user); showView('dashboard'); };

  const timer = setTimeout(go, 2200);

  // Skip link
  const skip = document.getElementById('welcome-skip');
  if (skip) {
    skip.onclick = e => { e.preventDefault(); clearTimeout(timer); go(); };
  }
}

/* ════════════════════════════════════════════════════════════════
   UTILITY
   ════════════════════════════════════════════════════════════════ */
function esc(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function setValue(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val;
}

/* ════════════════════════════════════════════════════════════════
   BOOT — runs on DOMContentLoaded
   ════════════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', async () => {

  /* Bind auth panel toggling */
  document.getElementById('link-to-signup')
    ?.addEventListener('click', e => {
      e.preventDefault();
      document.getElementById('panel-signin')?.classList.add('hidden');
      document.getElementById('panel-signup')?.classList.remove('hidden');
      showAlert('signup-alert', 'signup-alert-msg', '', false);
    });

  document.getElementById('link-to-signin')
    ?.addEventListener('click', e => {
      e.preventDefault();
      document.getElementById('panel-signup')?.classList.add('hidden');
      document.getElementById('panel-signin')?.classList.remove('hidden');
      showAlert('signin-alert', 'signin-alert-msg', '', false);
    });

  /* Bind form submissions */
  document.getElementById('form-signin')
    ?.addEventListener('submit', handleSignIn);

  document.getElementById('form-signup')
    ?.addEventListener('submit', handleSignUp);

  /* Password strength meter */
  document.getElementById('signup-password')
    ?.addEventListener('input', e => updatePwStrength(e.target.value));

  /* Toggle password visibility */
  bindTogglePassword();

  /* Check for an existing active session */
  try {
    const user = await Auth.checkSession();
    Dashboard.init(user);
    showView('dashboard');
  } catch (err) {
    showView('auth');
  }
});

const getApiBase = () => {
  const envUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!envUrl) return '/api';
  const clean = envUrl.trim().replace(/\/+$/, '');
  const isLocalTarget = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/api)?$/i.test(clean);
  if (
    typeof window !== 'undefined' &&
    isLocalTarget &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1'
  ) {
    return '/api';
  }
  return clean.endsWith('/api') ? clean : `${clean}/api`;
};

async function fetcher(endpoint, options = {}) {
  const url = `${getApiBase()}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    const res = await fetch(url, config);
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || `HTTP error! status: ${res.status}`);
    }
    return data;
  } catch (err) {
    console.error(`API Error on [${options.method || 'GET'} ${endpoint}]:`, err);
    throw err;
  }
}

export const api = {
  // Stats & Sync
  getStats: () => fetcher('/stats'),
  syncData: () => fetcher('/sync'),
  resetSeed: () => fetcher('/stats/reset-seed', { method: 'POST' }),

  // Books (Buku)
  getBooks: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return fetcher(`/books${q ? `?${q}` : ''}`);
  },
  getBook: (id) => fetcher(`/books/${id}`),
  createBook: (data) => fetcher('/books', { method: 'POST', body: JSON.stringify(data) }),
  updateBook: (id, data) => fetcher(`/books/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteBook: (id) => fetcher(`/books/${id}`, { method: 'DELETE' }),

  getStudents: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return fetcher(`/students${q ? `?${q}` : ''}`);
  },
  getStudent: (id) => fetcher(`/students/${id}`),
  loginStudent: (student_id, password) =>
    fetcher('/students/login', { method: 'POST', body: JSON.stringify({ student_id, password }) }),
  changeStudentPassword: (id, old_password, new_password) =>
    fetcher(`/students/${id}/change-password`, {
      method: 'POST',
      body: JSON.stringify({ old_password, new_password }),
    }),
  resetStudentPassword: (id, new_password) =>
    fetcher(`/students/${id}/reset-password`, {
      method: 'POST',
      body: JSON.stringify({ new_password }),
    }),
  createStudent: (data) => fetcher('/students', { method: 'POST', body: JSON.stringify(data) }),
  updateStudent: (id, data) => fetcher(`/students/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteStudent: (id) => fetcher(`/students/${id}`, { method: 'DELETE' }),

  // Borrowings (Peminjaman & Reservasi)
  getBorrowings: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return fetcher(`/borrowings${q ? `?${q}` : ''}`);
  },
  getReminders: () => fetcher('/borrowings/reminders'),
  getBorrowing: (id) => fetcher(`/borrowings/${id}`),
  createBorrowing: (data) => fetcher('/borrowings', { method: 'POST', body: JSON.stringify(data) }),
  handoverBorrowing: (id) => fetcher(`/borrowings/${id}/handover`, { method: 'PUT' }),
  requestReturnBorrowing: (id) => fetcher(`/borrowings/${id}/request-return`, { method: 'PUT' }),
  verifyReturnBorrowing: (id, data = {}) =>
    fetcher(`/borrowings/${id}/verify-return`, { method: 'PUT', body: JSON.stringify(data) }),
  cancelBorrowing: (id, reason = '') =>
    fetcher(`/borrowings/${id}/cancel`, { method: 'PUT', body: JSON.stringify({ reason }) }),
  returnBorrowing: (id, data = {}) =>
    fetcher(`/borrowings/${id}/return`, { method: 'PUT', body: JSON.stringify(data) }),
  extendBorrowing: (id, days = 7) =>
    fetcher(`/borrowings/${id}/extend`, { method: 'PUT', body: JSON.stringify({ days }) }),
  sendReminder: (id, method = 'WhatsApp') =>
    fetcher(`/borrowings/${id}/remind`, { method: 'POST', body: JSON.stringify({ method }) }),

  // Logs (Audit / Aktivitas)
  getLogs: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return fetcher(`/logs${q ? `?${q}` : ''}`);
  },
  createLog: (data) => fetcher('/logs', { method: 'POST', body: JSON.stringify(data) }),
};

export default api;

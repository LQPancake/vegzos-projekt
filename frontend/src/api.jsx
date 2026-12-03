const API_URL = 'http://localhost:3000';
const TOKEN_KEY = 'token';
const USER_KEY = 'user';

// The login is stored in localStorage (survives closing the browser)
// or in sessionStorage (ends with the browser tab), depending on "remember me"
export function getToken() {
    return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
    const raw = localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
    try {
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export function clearAuth() {
    for (const storage of [localStorage, sessionStorage]) {
        storage.removeItem(TOKEN_KEY);
        storage.removeItem(USER_KEY);
    }
}

export function saveAuth(token, user, remember) {
    clearAuth();
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem(TOKEN_KEY, token);
    storage.setItem(USER_KEY, JSON.stringify(user));
}

export class ApiError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

// Calls the backend. Body is a plain object, it is sent as JSON.
export async function apiFetch(path, options = {}) {
    const { body, headers: extraHeaders, ...rest } = options;
    const token = getToken();

    const headers = { 'Content-Type': 'application/json', ...extraHeaders };
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${path}`, {
        ...rest,
        headers,
        body: body ? JSON.stringify(body) : undefined,
    });
    const data = await response.json().catch(() => null);

    if (response.status === 401 && token && !path.startsWith('/auth/login')) {
        clearAuth();
        window.dispatchEvent(new Event('auth:logout'));
    }

    if (!response.ok) {
        throw new ApiError(response.status, data?.error || 'Request failed');
    }
    return data;
}
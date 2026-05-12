const API_BASE = import.meta.env.VITE_API_URL || '/api';

let authToken: string | null = null;

export interface AuthResult {
  token: string;
  email: string;
  userId: string;
}

export interface ProjectPayload {
  businessName: string;
  industry: string;
  services: string[];
  targetAudience: string;
  toneStyle: string;
}

export interface SectionResponse {
  id: string;
  projectId: string;
  sectionType: string;
  sectionOrder: number;
  content: string;
  isVisible: boolean;
}

export interface ProjectResponse {
  id: string;
  name: string;
  businessName: string;
  industry: string;
  services: string[];
  targetAudience: string;
  toneStyle: string;
  status: string;
  theme: string;
  sections: SectionResponse[];
  createdAt: string;
  updatedAt: string;
}

export interface SectionUpdatePayload {
  content?: string;
  isVisible?: boolean;
  sectionOrder?: number;
}

export function setAuthToken(token: string | null) {
  authToken = token;
  if (token) {
    localStorage.setItem('auth_token', token);
  } else {
    localStorage.removeItem('auth_token');
  }
}

export function getAuthToken(): string | null {
  if (!authToken) {
    authToken = localStorage.getItem('auth_token');
  }
  return authToken;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  const token = getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error('Cannot reach the backend. Make sure Spring Boot is running on localhost:8080 and restart the frontend dev server.');
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: `Request failed with HTTP ${response.status}` }));
    if ((response.status === 401 || response.status === 403) && !path.startsWith('/auth/')) {
      setAuthToken(null);
      throw new Error('Session expired. Please sign in again.');
    }

    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
}

// Auth
export const authApi = {
  signup: (email: string, password: string, fullName: string) =>
    request<AuthResult>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, fullName }),
    }),

  signin: (email: string, password: string) =>
    request<AuthResult>('/auth/signin', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
};

// Projects
export const projectApi = {
  list: () => request<ProjectResponse[]>('/projects'),

  get: (id: string) => request<ProjectResponse>(`/projects/${id}`),

  create: (data: ProjectPayload) =>
    request<ProjectResponse>('/projects', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    request<void>(`/projects/${id}`, { method: 'DELETE' }),

  updateTheme: (id: string, theme: string) =>
    request<ProjectResponse>(`/projects/${id}/theme`, {
      method: 'PUT',
      body: JSON.stringify({ theme }),
    }),

  regenerateSection: (projectId: string, sectionType: string) =>
    request<SectionResponse>(`/projects/${projectId}/sections/regenerate`, {
      method: 'POST',
      body: JSON.stringify({ sectionType }),
    }),

  addSection: (projectId: string, sectionType: string) =>
    request<SectionResponse>(`/projects/${projectId}/sections`, {
      method: 'POST',
      body: JSON.stringify({ sectionType }),
    }),

  updateSection: (sectionId: string, data: SectionUpdatePayload) =>
    request<SectionResponse>(`/projects/sections/${sectionId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteSection: (sectionId: string) =>
    request<void>(`/projects/sections/${sectionId}`, { method: 'DELETE' }),
};

// Images
export const imageApi = {
  generate: (projectId: string, prompt: string, imageType: string, sectionId?: string) =>
    request<{ imageUrl: string }>('/images/generate', {
      method: 'POST',
      body: JSON.stringify({ projectId, prompt, imageType, sectionId }),
    }),
};

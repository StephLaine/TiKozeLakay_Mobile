import { apiRequest } from '@/services/api-client';

export type AuthUser = {
  id: number;
  username: string;
  email: string;
  person: {
    first_name: string;
    last_name: string;
  };
  profiles: {
    id: number;
    name: string;
    role: string;
  };
};

type LoginResponse = {
  access_token: string;
  token_type: string;
};

export type RegisterPayload = {
  username: string;
  email: string;
  password: string;
  person: {
    first_name: string;
    last_name: string;
  };
  profiles: {
    id: number;
    name: string;
    page: string;
    role: string;
  };
};

const COLLECTOR_PROFILE = {
  id: 3,
  name: 'collector',
  page: 'collector_dashboard',
  role: 'COLLECT_AUDIO',
} as const;

export async function loginWithCredentials(username: string, password: string) {
  return apiRequest<LoginResponse>('/auth/login', {
    method: 'POST',
    body: { username, password },
  });
}

export async function fetchCurrentUser(token: string) {
  return apiRequest<AuthUser>('/auth/me', { token });
}

export async function loginWithGoogle(idToken: string) {
  return apiRequest<{ access_token: string; token_type: string }>('/auth/google/login', {
    method: 'POST',
    body: { credential: idToken },
  });
}

export async function forgotPassword(email: string) {
  return apiRequest<{ message: string }>('/auth/forget-password', {
    method: 'POST',
    body: { email },
  });
}

export async function resetPassword(token: string, newPassword: string) {
  return apiRequest<{ message: string }>('/auth/reset-password', {
    method: 'POST',
    body: { token, nouveau_mot_de_passe: newPassword },
  });
}

export async function registerUser(payload: {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
}) {
  return apiRequest<AuthUser>('/user/register', {
    method: 'POST',
    body: {
      username: payload.username,
      email: payload.email,
      password: payload.password,
      person: {
        first_name: payload.firstName,
        last_name: payload.lastName,
      },
      profiles: COLLECTOR_PROFILE,
    } satisfies RegisterPayload,
  });
}

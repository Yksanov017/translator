type CsrfHeader = {
  headerName: string;
  token: string;
};

export async function hasSession(signal: AbortSignal): Promise<boolean> {
  const response = await fetch('/api/session', { signal });
  if (response.status === 204) return true;
  if (response.status === 401) return false;
  throw new Error('Could not check session');
}

async function submitSessionAction(
  action: 'login' | 'logout',
  body?: URLSearchParams,
): Promise<Response> {
  const csrfResponse = await fetch('/api/csrf');
  if (!csrfResponse.ok) throw new Error('Could not get CSRF token');

  const { headerName, token }: CsrfHeader = await csrfResponse.json();
  return fetch('/api/' + action, {
    method: 'POST',
    headers: { [headerName]: token },
    body,
  });
}

export async function signIn(username: string, password: string): Promise<boolean> {
  const response = await submitSessionAction('login', new URLSearchParams({ username, password }));
  if (response.status === 204) return true;
  if (response.status === 401) return false;
  throw new Error('Could not sign in');
}

export async function signOut(): Promise<void> {
  const response = await submitSessionAction('logout');
  if (response.status !== 204) throw new Error('Could not sign out');
}

import { useEffect, useState, type SubmitEvent } from 'react';
import { hasSession, signIn, signOut } from './session';

function Login({ onSignedIn }: { onSignedIn: () => void }) {
  const [busy, setBusy] = useState(false);
  const [visiblePassword, setVisiblePassword] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setError('');

    try {
      const valid = await signIn(
        String(fields.get('username')).trim(),
        String(fields.get('password')),
      );

      if (valid) {
        onSignedIn();
      } else {
        setError('Неверный логин или пароль.');
      }
    } catch {
      setError('Не удалось войти. Попробуйте ещё раз.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="main">
      <section className="card login" aria-labelledby="login-heading">
        <span className="mark" aria-hidden="true"><span className="lock" /></span>
        <h1 id="login-heading">Вход</h1>
        <form className="login-form" onSubmit={submit} aria-busy={busy}>
          <div className="field">
            <label htmlFor="username">Логин</label>
            <input id="username" name="username" autoComplete="username" required />
          </div>
          <div className="field">
            <label htmlFor="password">Пароль</label>
            <div className="password">
              <input
                id="password"
                name="password"
                type={visiblePassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
              />
              <button
                className="password-toggle"
                type="button"
                aria-controls="password"
                aria-label={visiblePassword ? 'Скрыть пароль' : 'Показать пароль'}
                onClick={() => setVisiblePassword(!visiblePassword)}
              >
                {visiblePassword ? 'Скрыть' : 'Показать'}
              </button>
            </div>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="primary" type="submit" disabled={busy}>
            {busy ? 'Вход…' : 'Войти'}
          </button>
        </form>
      </section>
    </main>
  );
}

function Welcome({ onSignedOut }: { onSignedOut: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function logout() {
    setBusy(true);
    setError('');

    try {
      await signOut();
      onSignedOut();
    } catch {
      setError('Не удалось выйти. Попробуйте ещё раз.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <header className="topbar">
        <button className="logout" type="button" disabled={busy} onClick={logout}>
          {busy ? 'Выход…' : 'Выход'}
        </button>
      </header>
      <main className="main">
        <section className="card welcome" aria-labelledby="welcome-heading">
          <span className="mark" aria-hidden="true"><span className="check" /></span>
          <h1 id="welcome-heading">Добро Пожаловать</h1>
          {error && <p className="error" role="alert">{error}</p>}
        </section>
      </main>
    </>
  );
}

type SessionState = 'checking' | 'signedIn' | 'signedOut';

export function App() {
  const [session, setSession] = useState<SessionState>('checking');

  useEffect(() => {
    const controller = new AbortController();

    hasSession(controller.signal)
      .then((active) => setSession(active ? 'signedIn' : 'signedOut'))
      .catch(() => {
        if (!controller.signal.aborted) setSession('signedOut');
      });

    return () => controller.abort();
  }, []);

  if (session === 'checking') {
    return <main className="main"><p role="status">Проверка сеанса…</p></main>;
  }

  if (session === 'signedIn') {
    return <Welcome onSignedOut={() => setSession('signedOut')} />;
  }

  return <Login onSignedIn={() => setSession('signedIn')} />;
}

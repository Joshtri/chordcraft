import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { notify, notifyError } from '../ui/toast';
import { useSettings, useThemeAttribute } from '../ui/hooks/useSettings';
import {
  ApiError,
  cachedOptions,
  cachedUser,
  clearLink,
  deleteAccount,
  fetchMe,
  fetchOptions,
  link,
  logOut,
  resendVerification,
  verifyEmail,
  type AuthOptions,
  type User,
} from './api';
import { AuthScreen, type AuthMode, type Notice } from './AuthScreen';

interface Auth {
  /** The logged in account, or null while using the app without one. */
  user: User | null;
  /** True while the server could not be reached and the app runs on the saved account. */
  offline: boolean;
  /** Confirmation emails can be sent, so it makes sense to ask people to confirm. */
  emailEnabled: boolean;
  /** Shows the log in or sign up screen. Songs stay on the device either way. */
  openAccountScreen(mode?: AuthMode): void;
  logOut(): Promise<void>;
  deleteAccount(password: string): Promise<void>;
  resendVerification(): Promise<void>;
}

/** Auth for a logged in account, for components that only show up when there is one. */
export type SignedInAuth = Auth & { user: User };

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth needs <AuthGate>');
  return auth;
}

/** For components that only render with a logged in account (account dialogs, the email banner). */
export function useSignedInAuth(): SignedInAuth {
  const auth = useAuth();
  if (!auth.user) throw new Error('useSignedInAuth needs a logged in account');
  return auth as SignedInAuth;
}

type State =
  | { kind: 'guest' }
  | { kind: 'in'; user: User; offline: boolean }
  /** The account screen is showing, opened from a link or by the person. */
  | { kind: 'account'; mode?: AuthMode; notice?: Notice };

// read once: the address bar is cleaned up right after
const resetToken = link.reset;

/**
 * Accounts are optional: the app opens straight away, with or without one. Songs are only
 * ever stored on the device, so nothing is lost without an account.
 * A saved account is used right away, then checked with the server. Without internet it keeps
 * working, so the desktop app still opens offline after the first login.
 * Also finishes the links from emails: /app/?verify=… confirms the email, /app/?reset=… asks for
 * a new password, and /app/?mode=signup|login|forgot opens that screen.
 */
export function AuthGate({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<AuthOptions>(cachedOptions);
  const [state, setState] = useState<State>(() => {
    if (resetToken || link.mode) return { kind: 'account' };
    const saved = cachedUser();
    return saved ? { kind: 'in', user: saved, offline: false } : { kind: 'guest' };
  });

  useEffect(() => {
    let cancelled = false;
    clearLink();
    fetchOptions().then((o) => !cancelled && setOptions(o), () => {});
    if (resetToken) return;

    void (async () => {
      const hadAccount = cachedUser() !== null;
      let notice: Notice | undefined;
      if (link.verify) {
        try {
          await verifyEmail(link.verify);
          notice = { tone: 'success', text: 'Email confirmed.' };
        } catch (error) {
          notice = { tone: 'error', text: error instanceof ApiError ? error.message : 'Something went wrong. Try again.' };
        }
      }
      try {
        const user = await fetchMe();
        if (cancelled) return;
        setState({ kind: 'in', user, offline: false });
        if (notice) (notice.tone === 'success' ? notify : notifyError)(notice.text);
      } catch (error) {
        if (cancelled) return;
        // offline or a server hiccup: keep a saved account going
        const saved = error instanceof ApiError && error.status === 401 ? null : cachedUser();
        if (saved) {
          setState({ kind: 'in', user: saved, offline: true });
        } else if (notice) {
          // an emailed link was opened while logged out: show the result next to the login form
          const text = notice.tone === 'success' ? 'Email confirmed. Log in to keep going.' : notice.text;
          setState({ kind: 'account', mode: 'login', notice: { ...notice, text } });
        } else {
          // keep the account screen if a link asked for it, else carry on without an account
          setState((prev) => (prev.kind === 'account' ? prev : { kind: 'guest' }));
          if (hadAccount) notify('You were logged out', 'Log in again from Settings. Songs on this device are still here.');
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const signOut = useCallback(async () => {
    await logOut().catch(() => {});
    setState({ kind: 'guest' });
    notify('Logged out', 'Songs on this device are still here.');
  }, []);

  const removeAccount = useCallback(async (password: string) => {
    await deleteAccount(password);
    setState({ kind: 'guest' });
    notify('Account deleted', 'Songs on this device were kept.');
  }, []);

  const openAccountScreen = useCallback((mode?: AuthMode) => setState({ kind: 'account', mode }), []);

  const auth = useMemo<Auth>(
    () => ({
      user: state.kind === 'in' ? state.user : null,
      offline: state.kind === 'in' && state.offline,
      emailEnabled: options.email,
      openAccountScreen,
      logOut: signOut,
      deleteAccount: removeAccount,
      resendVerification,
    }),
    [state, options.email, openAccountScreen, signOut, removeAccount],
  );

  if (state.kind === 'account') {
    return (
      <AccountScreen
        checking={false}
        mode={state.mode}
        notice={state.notice}
        options={options}
        resetToken={resetToken}
        onSignedIn={(user) => setState({ kind: 'in', user, offline: false })}
        onSkip={() => setState({ kind: 'guest' })}
      />
    );
  }
  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}

function AccountScreen(props: Parameters<typeof AuthScreen>[0]) {
  const settings = useSettings();
  useThemeAttribute(settings.theme);
  return <AuthScreen {...props} />;
}

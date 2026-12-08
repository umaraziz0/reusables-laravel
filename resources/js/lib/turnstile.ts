/**
 * The parts of Cloudflare Turnstile's explicit rendering API that the app
 * uses. See https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/.
 */
export interface TurnstileRenderOptions {
  sitekey: string;
  theme?: 'light' | 'dark' | 'auto';
  action?: string;
  /** `false` stops Turnstile adding its own hidden input, since the field renders one. */
  'response-field'?: boolean;
  'refresh-expired'?: 'auto' | 'manual' | 'never';
  callback?: (token: string) => void;
  'expired-callback'?: () => void;
  /** Returning `true` tells Turnstile the error was handled. */
  'error-callback'?: (code: string) => boolean | void;
}

export interface Turnstile {
  render: (container: HTMLElement, options: TurnstileRenderOptions) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

const SCRIPT_URL =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

let loading: Promise<Turnstile> | undefined;

/**
 * Loads the Turnstile script once and resolves with its API. A failed load
 * is forgotten, so the next field to mount tries again.
 */
export function loadTurnstile(): Promise<Turnstile> {
  if (globalThis.window.turnstile) {
    return Promise.resolve(globalThis.window.turnstile);
  }

  loading ??= new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement('script');

    script.src = SCRIPT_URL;
    script.async = true;

    script.addEventListener('load', () => {
      if (globalThis.window.turnstile) {
        resolve(globalThis.window.turnstile);
      } else {
        reject(new Error('Turnstile loaded without its API.'));
      }
    });

    script.addEventListener('error', () => {
      script.remove();

      loading = undefined;

      reject(new Error('Turnstile failed to load.'));
    });

    document.head.append(script);
  });

  return loading;
}

import { Component, type ReactNode } from 'react';
import * as Sentry from '@sentry/react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  isChunkError: boolean;
}

// A new deploy rotates Vite's hashed chunk filenames. A tab holding a stale
// index.html then fails to import an old chunk with messages like "Failed to
// fetch dynamically imported module" or "error loading dynamically imported
// module". This is recoverable — reloading picks up the fresh asset manifest.
const CHUNK_ERROR_RE =
  /dynamically imported module|failed to fetch.*module|Importing a module script failed|ChunkLoadError|Loading chunk \d+ failed/i;

function isChunkLoadError(error: Error | null): boolean {
  if (!error) return false;
  return error.name === 'ChunkLoadError' || CHUNK_ERROR_RE.test(error.message);
}

const RELOAD_GUARD_KEY = 'chunk-error-reloaded-at';

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, isChunkError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, isChunkError: isChunkLoadError(error) };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // A stale-chunk error after a deploy is expected, not a real fault — recover
    // by reloading once instead of surfacing a system error to the user. A short
    // time-based guard avoids a reload loop if the asset is genuinely missing.
    if (isChunkLoadError(error)) {
      const last = Number(sessionStorage.getItem(RELOAD_GUARD_KEY) || 0);
      if (Date.now() - last > 10_000) {
        sessionStorage.setItem(RELOAD_GUARD_KEY, String(Date.now()));
        window.location.reload();
      }
      return;
    }

    Sentry.captureException(error, {
      contexts: { react: { componentStack: info.componentStack } },
    });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, isChunkError: false });
  };

  render() {
    if (this.state.hasError) {
      if (this.state.isChunkError) {
        return (
          <div className="min-h-[60vh] flex items-center justify-center p-8">
            <div className="max-w-md w-full text-center space-y-4">
              <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <RefreshCw className="h-6 w-6 text-primary animate-spin" />
              </div>
              <h2 className="text-xl font-semibold">Updating to the latest version</h2>
              <p className="text-sm text-muted-foreground">
                A new version is available. Reloading now&hellip;
              </p>
              <div className="flex justify-center">
                <Button onClick={() => window.location.reload()}>
                  Reload now
                </Button>
              </div>
            </div>
          </div>
        );
      }

      return (
        <div className="min-h-[60vh] flex items-center justify-center p-8">
          <div className="max-w-md w-full text-center space-y-4">
            <div className="mx-auto w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
              <AlertCircle className="h-6 w-6 text-destructive" />
            </div>
            <h2 className="text-xl font-semibold">Something went wrong</h2>
            <p className="text-sm text-muted-foreground">
              An unexpected error occurred. Please try refreshing the page.
            </p>
            {import.meta.env.DEV && this.state.error && (
              <pre className="text-xs text-left bg-muted p-3 rounded overflow-auto max-h-32">
                {this.state.error.message}
              </pre>
            )}
            <div className="flex gap-2 justify-center">
              <Button variant="outline" onClick={this.handleReset}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Try again
              </Button>
              <Button onClick={() => window.location.reload()}>
                Reload page
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

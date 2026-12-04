import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected rendering error occurred.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('ECOGUARD ErrorBoundary:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center p-6 bg-[var(--background)]">
          <div className="max-w-lg w-full bg-[var(--card)] border border-[var(--border)] rounded-xl p-8">
            <div className="flex items-center gap-3 text-red-400 mb-3">
              <AlertTriangle className="w-5 h-5" />
              <h2 className="font-serif text-lg font-bold text-[var(--foreground)]">Interface Recovery Needed</h2>
            </div>
            <p className="text-sm text-[var(--muted-foreground)] leading-relaxed mb-5">
              A component encountered an unexpected error: <span className="font-mono text-xs">{this.state.message}</span>
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-[10px] hover:opacity-90 transition-opacity"
            >
              <RotateCcw className="w-4 h-4" />
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

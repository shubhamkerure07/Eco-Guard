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
        <div className="min-h-[60vh] flex items-center justify-center p-6 bg-[#F6F5EF]">
          <div className="max-w-lg w-full bg-white border border-[#D5DCD2] rounded-sm p-8">
            <div className="flex items-center gap-3 text-[#8C3325] mb-3">
              <AlertTriangle className="w-5 h-5" />
              <h2 className="font-display text-lg font-bold">Interface Recovery Needed</h2>
            </div>
            <p className="text-sm text-[#4A554E] leading-relaxed mb-5">
              A component encountered an unexpected error: <span className="font-mono text-xs">{this.state.message}</span>
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-[#173D32] text-white rounded-sm hover:bg-[#235243] transition-colors"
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

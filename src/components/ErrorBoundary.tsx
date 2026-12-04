import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  {children: React.ReactNode},
  ErrorBoundaryState
> {
  constructor(props: {children: React.ReactNode}) {
    super(props);
    this.state = {hasError: false, message: ''};
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application boundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F5F3] text-[#171717] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E8E8E5] rounded-[24px] p-8 text-center">
            <p className="text-xs uppercase tracking-[0.2em] text-[#C5A15A] mb-3">
              Ashraf Jewellers
            </p>
            <h2 className="font-serif text-3xl mb-3">Unable to display view</h2>
            <p className="text-sm text-[#171717]/70 mb-6 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-full bg-[#171717] text-white text-xs tracking-wider uppercase hover:bg-[#171717]/90 transition-colors"
            >
              Reload Storefront
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

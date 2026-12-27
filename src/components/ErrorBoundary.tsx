import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#090A0D] text-[#F4F1EA] p-6">
          <div className="max-w-md w-full border border-[#D4AF37]/25 bg-[#12141B] p-8 text-center space-y-4">
            <h1 className="font-display text-2xl text-[#E0B94B]">Something Went Wrong</h1>
            <p className="text-sm text-[#B8B3A7]">
              We encountered an unexpected display error. Please reload to continue browsing R.KENNY AUTOS.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="gold-button px-5 py-2.5 text-sm font-semibold rounded-md cursor-pointer"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

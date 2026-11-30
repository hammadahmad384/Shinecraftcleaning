import React from 'react';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F8FA] flex items-center justify-center px-4">
          <div className="max-w-md bg-white p-8 rounded-2xl border border-[#B6C5D2]/40 text-center space-y-4">
            <h1 className="font-display text-2xl font-bold text-brand">
              Something went wrong
            </h1>
            <p className="text-sm text-brand/75">
              Please reload the page or return to the ShineCraft homepage.
            </p>
            <a
              href="/"
              className="inline-block px-5 py-2.5 rounded-lg bg-brand text-white text-sm font-semibold"
            >
              Return to Homepage
            </a>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

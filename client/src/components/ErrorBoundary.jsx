import { Component } from 'react';

// Last line of defence: a render crash shows a recoverable message instead of a blank page.
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Unhandled UI error', error, info?.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert" className="mx-auto mt-24 max-w-md rounded-lg border border-red-200 bg-red-50 p-6 text-center">
        <h1 className="text-lg font-semibold text-red-800">Something went wrong</h1>
        <p className="mt-2 text-sm text-red-700">An unexpected error occurred. Reloading the page usually fixes it.</p>
        <button className="btn-primary mt-4" onClick={() => window.location.reload()}>
          Reload page
        </button>
      </div>
    );
  }
}

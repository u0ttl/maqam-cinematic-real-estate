import React from 'react';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  State
> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('MAQAM UI boundary caught error:', error.message);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div
          style={{
            minHeight: '50vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1rem',
            padding: '3rem',
            textAlign: 'center',
            background: '#0e0e0d',
            color: '#f4efe6',
          }}
        >
          <p style={{ fontSize: '1.1rem', margin: 0 }}>
            تعذر تحميل هذا المشهد التفاعلي حالياً.
          </p>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => window.location.reload()}
          >
            إعادة التحميل
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

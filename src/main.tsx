import { Component, type ErrorInfo, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Unregister stale dev service workers from previous reloads so Vite dev never serves outdated chunks
if (import.meta.env.DEV && typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((registrations) => {
    for (const reg of registrations) {
      if (reg.active?.scriptURL.includes('dev-sw.js') || reg.installing?.scriptURL.includes('dev-sw.js')) {
        void reg.unregister();
      }
    }
  }).catch(() => {});
}

class AppErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Erro inesperado' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Lexis Reader render error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
            <h1 className="text-lg font-bold text-slate-900">
              Algo interrompeu o carregamento da página
            </h1>
            <p className="text-sm text-slate-600">
              Se houver dados antigos em cache no navegador, limpar os dados locais restaura o aplicativo imediatamente.
            </p>
            <button
              type="button"
              onClick={() => {
                try {
                  localStorage.removeItem('lexis_reader_progress_v1');
                } catch {
                  // ignore
                }
                window.location.reload();
              }}
              className="w-full py-2.5 px-4 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 cursor-pointer"
            >
              Limpar cache e recarregar
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const rootElement = document.getElementById('root');

if (rootElement) {
  const showRecoveryScreen = (detail?: string) => {
    if (rootElement.childElementCount > 0) return;
    rootElement.innerHTML =
      '<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;color:#0f172a">' +
      '<div style="max-width:440px;width:100%;background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:24px">' +
      '<h1 style="margin:0 0 8px;font-size:18px;font-weight:700">Não foi possível iniciar o aplicativo</h1>' +
      '<p style="margin:0 0 16px;font-size:14px;color:#475569">' +
      (detail ? String(detail).replace(/[<>&]/g, '') : 'Limpe o cache local e recarregue a página.') +
      '</p>' +
      '<button onclick="try{localStorage.removeItem(\'lexis_reader_progress_v1\')}catch(e){}location.reload()" style="width:100%;padding:10px 16px;border:0;border-radius:8px;background:#0f172a;color:#fff;font-weight:600;cursor:pointer">Limpar cache e recarregar</button>' +
      '</div></div>';
  };

  window.addEventListener('error', (event) => {
    showRecoveryScreen(event.message);
  });
  window.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason instanceof Error ? event.reason.message : String(event.reason || '');
    showRecoveryScreen(reason);
  });

  (window as unknown as { __LEXIS_BOOTED__?: boolean }).__LEXIS_BOOTED__ = true;

  createRoot(rootElement).render(
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  );
}

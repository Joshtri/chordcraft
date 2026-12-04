import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './i18n';
import './styles.css';
import type { Page } from './components/Nav';
import { App } from './pages/Pages';

const root = document.getElementById('root')!;
const pages: Page[] = ['home', 'privacy', 'terms', 'notFound', 'admin'];
const page = pages.find((p) => p === root.dataset.page) ?? 'notFound';

createRoot(root).render(
  <StrictMode>
    <App page={page} />
  </StrictMode>,
);

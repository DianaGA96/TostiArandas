// =============================================================================
// Modo Borrador Visual (VITE_DRAFT_MODE)
// =============================================================================
// Actívalo en Netlify con VITE_DRAFT_MODE=true para enviar a la cliente una
// vista previa segura enfocada en diseño, estructura y navegación (sin abrir
// WhatsApp, llamadas telefónicas, redes externas ni el panel /admin).
// También puedes probarlo localmente agregando ?draft=1 a la URL.

const envDraft = String(import.meta.env.VITE_DRAFT_MODE || '').trim().toLowerCase() === 'true';

const urlDraft =
  typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).get('draft') === '1';

export const isDraftMode = envDraft || urlDraft;

export function applyDraftRobotsMeta() {
  if (!isDraftMode || typeof document === 'undefined') return;
  let meta = document.querySelector('meta[name="robots"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute('name', 'robots');
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', 'noindex, nofollow');
}

import React, { useState } from 'react';
import { Eye, X } from 'lucide-react';

export function DraftBanner() {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <div className="draft-banner" role="region" aria-label="Aviso de borrador visual">
      <div className="container draft-banner-inner">
        <div className="draft-banner-text">
          <Eye size={16} />
          <span>
            <strong>Borrador Visual v1 · TostyArandas</strong> — Vista previa para revisión de
            diseño, colores, estructura y navegación (los botones de envío/llamada están en modo
            demostración).
          </span>
        </div>
        <button
          type="button"
          className="draft-banner-close"
          aria-label="Ocultar aviso de borrador"
          onClick={() => setDismissed(true)}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

export function DraftToast({ message, onClose }) {
  if (!message) return null;

  return (
    <div className="draft-toast" role="status" aria-live="polite">
      <Eye size={17} style={{ flexShrink: 0, color: 'var(--color-primary-yellow)' }} />
      <span>{message}</span>
      <button
        type="button"
        className="draft-toast-close"
        aria-label="Cerrar aviso"
        onClick={onClose}
      >
        <X size={14} />
      </button>
    </div>
  );
}

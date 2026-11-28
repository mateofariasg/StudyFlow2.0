import { useEffect } from 'react';

/** Modal con los pasos de una técnica de estudio. Se monta solo mientras está abierto. */
export default function StepsModal({ technique, onClose }) {
  // Cierra con la tecla Escape.
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal-overlay" id="steps-modal" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="steps-modal-title">
        <div className="modal-card-header">
          <h3 id="steps-modal-title">
            <i className={technique.icon} /> {technique.name}
          </h3>
          <button type="button" className="icon-btn" aria-label="Cerrar" autoFocus onClick={onClose}>
            <i className="ri-close-line" />
          </button>
        </div>

        <div className="technique-steps">
          <ol>{technique.steps.map((s) => <li key={s}>{s}</li>)}</ol>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

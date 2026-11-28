import { useEffect } from 'react';

/** Modal de confirmación para acciones destructivas. Se usa a través de useConfirm(). */
export default function ConfirmModal({
  title,
  message,
  confirmLabel = 'Eliminar',
  icon = 'ri-delete-bin-line',
  onConfirm,
  onCancel,
}) {
  // Escape cierra solo esta ventana, aunque haya otro modal abierto debajo.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      onCancel();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onCancel]);

  return (
    <div className="modal-overlay" id="confirm-modal" onClick={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="modal-card" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-message">
        <div className="modal-card-header">
          <h3 id="confirm-title">
            <i className={icon} /> {title}
          </h3>
          <button type="button" className="icon-btn" aria-label="Cerrar" onClick={onCancel}>
            <i className="ri-close-line" />
          </button>
        </div>

        <p id="confirm-message" className="confirm-message">{message}</p>

        <div className="modal-actions">
          <button type="button" className="btn-ghost" autoFocus onClick={onCancel}>
            Cancelar
          </button>
          <button type="button" className="btn-danger" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

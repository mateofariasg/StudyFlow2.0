import { useEffect, useState } from 'react';
import { useToast } from '../context/ToastContext.jsx';

/** Modal para cambiar la meta mensual de libros. Se monta solo mientras está abierto. */
export default function GoalModal({ goal, onClose, onSave }) {
  const toast = useToast();
  const [value, setValue] = useState(String(goal));

  // Cierra con la tecla Escape.
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = Number(value);
    if (!Number.isInteger(next) || next < 1) {
      toast.warning('La meta debe ser un número entero mayor que 0.');
      return;
    }
    onSave(next);
  };

  return (
    <div className="modal-overlay" id="goal-modal" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-card">
        <div className="modal-card-header">
          <h3>
            <i className="ri-trophy-line" /> Cambiar meta
          </h3>
          <button type="button" className="icon-btn" aria-label="Cerrar" onClick={onClose}>
            <i className="ri-close-line" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="field-group">
            <label htmlFor="goal-books">Nueva meta mensual (libros)</label>
            <input
              className="field-input"
              type="number"
              id="goal-books"
              min="1"
              step="1"
              autoFocus
              onFocus={(e) => e.target.select()}
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn-ghost" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              <i className="ri-save-line" /> Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useToast } from '../context/ToastContext.jsx';

/** Modal para crear una técnica personalizada. Se monta solo mientras está abierto. */
export default function CustomTechniqueModal({ onClose, onSave }) {
  const toast = useToast();
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');

  // Cierra con la tecla Escape.
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.warning('El nombre es obligatorio.');
      return;
    }
    onSave({ name: name.trim(), desc: desc.trim() });
  };

  return (
    <div className="modal-overlay" id="custom-technique-modal" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="custom-technique-title">
        <div className="modal-card-header">
          <h3 id="custom-technique-title">
            <i className="ri-lightbulb-line" /> Técnica personalizada
          </h3>
          <button type="button" className="icon-btn" aria-label="Cerrar" onClick={onClose}>
            <i className="ri-close-line" />
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit} noValidate>
          <div className="field-group">
            <label htmlFor="technique-name">Nombre *</label>
            <input
              className="field-input"
              type="text"
              id="technique-name"
              placeholder="Ej: Repaso en voz alta"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="field-group">
            <label htmlFor="technique-desc">Descripción breve</label>
            <textarea
              className="field-input"
              id="technique-desc"
              rows="3"
              placeholder="¿En qué consiste?"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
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

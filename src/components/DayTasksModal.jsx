import { useEffect } from 'react';
import { useTasks } from '../context/TasksContext.jsx';

const PRIORITY_LABEL = { alta: 'Alta', media: 'Media', baja: 'Baja' };

/** Modal con el detalle de las tareas de un día. Se monta solo mientras está abierto. */
export default function DayTasksModal({ date, tasks, onClose }) {
  const { toggleTask, openTaskModal, deleteTask } = useTasks();

  // Cierra con la tecla Escape.
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Cierra este modal antes de abrir el formulario, para no apilar dos ventanas.
  const openForm = (taskId, day) => {
    onClose();
    openTaskModal(taskId, day);
  };

  const title = date.toLocaleDateString('es-EC', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="modal-overlay" id="day-modal" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="day-modal-title">
        <div className="modal-card-header">
          <h3 id="day-modal-title">
            <i className="ri-calendar-line" /> {title}
          </h3>
          <button type="button" className="icon-btn" aria-label="Cerrar" autoFocus onClick={onClose}>
            <i className="ri-close-line" />
          </button>
        </div>

        {tasks.length === 0 ? (
          <div className="empty-state">
            <i className="ri-task-line" />
            <p>Sin tareas para este día.</p>
          </div>
        ) : (
          <ul className="day-task-list">
            {tasks.map((t) => {
              const priority = t.priority || 'baja';
              return (
                <li className="day-task" key={t._id}>
                  <button
                    type="button"
                    className={`task-check ${t.done ? 'done' : ''}`}
                    title={t.done ? 'Marcar pendiente' : 'Completar'}
                    aria-label={t.done ? 'Marcar pendiente' : 'Completar'}
                    onClick={() => toggleTask(t._id, t.done)}
                  />
                  <div className="day-task-body">
                    <h4 className={t.done ? 'done-text' : ''}>{t.text}</h4>
                    {t.description && <p>{t.description}</p>}
                    <div className="day-task-meta">
                      <span className={`task-badge badge-${priority}`}>{PRIORITY_LABEL[priority]}</span>
                      <span>
                        <i className="ri-time-line" />{' '}
                        {new Date(t.dueDate).toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      {t.category && <span><i className="ri-folder-line" /> {t.category}</span>}
                      {t.subject && <span><i className="ri-book-line" /> {t.subject}</span>}
                    </div>
                  </div>
                  <div className="day-task-actions">
                    <button type="button" className="icon-btn" title="Editar" aria-label="Editar" onClick={() => openForm(t._id)}>
                      <i className="ri-edit-line" />
                    </button>
                    <button type="button" className="icon-btn day-task-delete" title="Eliminar" aria-label="Eliminar" onClick={() => deleteTask(t._id)}>
                      <i className="ri-delete-bin-line" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <div className="modal-actions">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cerrar
          </button>
          <button type="button" className="btn-primary" onClick={() => openForm(null, date)}>
            <i className="ri-add-line" /> Nueva Tarea
          </button>
        </div>
      </div>
    </div>
  );
}

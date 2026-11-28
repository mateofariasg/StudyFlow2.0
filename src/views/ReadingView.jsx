import { useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { useNotifications } from '../context/NotificationsContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useConfirm } from '../context/ConfirmContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import BookModal from '../components/BookModal.jsx';
import GoalModal from '../components/GoalModal.jsx';

const SPINE = {
  quiero: { bg: 'rgba(148,163,184,0.1)', color: '#94a3b8', icon: 'ri-pushpin-line' },
  leyendo: { bg: 'rgba(59,130,246,0.15)', color: '#3b82f6', icon: 'ri-book-open-line' },
  completado: { bg: 'rgba(16,185,129,0.15)', color: '#10b981', icon: 'ri-checkbox-circle-line' },
};
const STATUS_LABEL = { quiero: 'Quiero leer', leyendo: 'Leyendo', completado: 'Completado' };
const EMPTY_MSG = {
  all: 'Agrega tu primer libro para comenzar el reto.',
  leyendo: 'No tienes libros en progreso.',
  completado: 'Aún no has completado ningún libro este mes.',
  quiero: 'Tu lista de deseos está vacía.',
};

function BookCard({ book: b, onStatus, onEdit, onDelete }) {
  const style = SPINE[b.status] || SPINE.quiero;
  return (
    <article className="book-card" style={{ '--book-color': style.color, '--book-bg': style.bg }}>
      <div className="book-top">
        <div className="book-spine"><i className={style.icon} /></div>
        <div className="book-meta">
          <h4 className="book-title" title={b.title}>{b.title}</h4>
          <div className="book-author">{b.author || 'Autor desconocido'}</div>
        </div>
        <span className={`book-status-badge bs-${b.status}`}>{STATUS_LABEL[b.status]}</span>
      </div>

      {b.notes && <p className="book-notes-text">{b.notes}</p>}

      <div className="book-footer">
        <div className="book-details">
          {b.pages ? (
            <span><i className="ri-file-list-2-line" /> {b.pages} págs.</span>
          ) : null}
          <span title="Fecha en que se añadió">
            <i className="ri-calendar-line" />{' '}
            {new Date(b.createdAt).toLocaleDateString('es-EC', { day: 'numeric', month: 'short' })}
          </span>
        </div>

        <div className="book-actions">
          <button type="button" className="icon-btn" title="Editar" aria-label="Editar" onClick={() => onEdit(b.id)}>
            <i className="ri-edit-line" />
          </button>
          <button type="button" className="icon-btn book-delete" title="Eliminar" aria-label="Eliminar" onClick={() => onDelete(b.id)}>
            <i className="ri-delete-bin-line" />
          </button>
          {b.status === 'quiero' && (
            <button type="button" className="btn-secondary" onClick={() => onStatus(b.id, 'leyendo')}>
              <i className="ri-book-open-line" /> Empezar
            </button>
          )}
          {b.status === 'leyendo' && (
            <button type="button" className="btn-primary" onClick={() => onStatus(b.id, 'completado')}>
              <i className="ri-check-line" /> Completar
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default function ReadingView() {
  // Mismo formato de siempre: sf_reading = { books, goal }
  const [store, setStore] = useLocalStorage('sf_reading', { books: [], goal: 5 });
  const books = store.books || [];
  const goal = store.goal || 5;

  const { add: addNotification } = useNotifications();
  const { syncStats } = useAuth();
  const toast = useToast();
  const confirm = useConfirm();

  const [filter, setFilter] = useState('all');
  const [modal, setModal] = useState({ open: false, bookId: null });
  const [goalOpen, setGoalOpen] = useState(false);

  const count = (status) => books.filter((b) => b.status === status).length;
  const completed = count('completado');
  const reading = count('leyendo');
  const want = count('quiero');
  const pct = Math.min(100, Math.round((completed / goal) * 100)) || 0;
  const list = filter === 'all' ? books : books.filter((b) => b.status === filter);

  const announceCompleted = (title) => {
    addNotification({ title: '¡Libro completado!', msg: `Terminaste "${title}". ¡Excelente lectura!`, urgency: 4, icon: 'ri-book-2-line' });
  };

  const saveGoal = (next) => {
    setStore((s) => ({ ...s, goal: next }));
    setGoalOpen(false);
    toast.success('Meta mensual actualizada.');
  };

  const saveBook = (data) => {
    const id = modal.bookId;
    const prev = id ? books.find((b) => b.id === id) : null;

    setStore((s) => ({
      ...s,
      books: id
        ? (s.books || []).map((b) => (b.id === id ? { ...b, ...data } : b))
        : [{ id: Date.now().toString(), ...data, createdAt: Date.now() }, ...(s.books || [])],
    }));

    // El XP y el aviso solo se dan al PASAR a "completado" (no al volver a editar un libro ya completado).
    if (data.status === 'completado' && prev?.status !== 'completado') {
      announceCompleted(data.title);
      syncStats({ xp: 30 });
    }

    setModal({ open: false, bookId: null });
    toast.success(id ? 'Libro actualizado correctamente.' : 'Lectura registrada correctamente.');
  };

  const changeStatus = (id, status) => {
    const b = books.find((x) => x.id === id);
    if (!b) return;
    setStore((s) => ({ ...s, books: (s.books || []).map((x) => (x.id === id ? { ...x, status } : x)) }));
    if (status === 'completado') {
      announceCompleted(b.title);
      syncStats({ xp: 30 });
      toast.success(`¡Completaste "${b.title}"!`);
    }
  };

  const deleteBook = async (id) => {
    const b = books.find((x) => x.id === id);
    if (!b) return;
    const ok = await confirm({
      title: 'Eliminar libro',
      message: `¿Eliminar "${b.title}"? Esta acción no se puede deshacer.`,
    });
    if (!ok) return;
    setStore((s) => ({ ...s, books: (s.books || []).filter((x) => x.id !== id) }));
  };

  const editing = modal.bookId ? books.find((b) => b.id === modal.bookId) : null;

  return (
    <>
      <div className="view-title"><i className="ri-book-2-line" /> Reto de Lectura</div>
      <div className="view-subtitle">Establece tu meta mensual y registra los libros que lees.</div>

      <div className="reading-overview">
        <div className="reading-goal-card">
          <h3><i className="ri-trophy-line" style={{ color: 'var(--yellow)' }} /> Meta del Mes</h3>
          <div className="goal-nums">{completed} <span>/ {goal} libros</span></div>
          <div className="progress-bar" style={{ margin: '8px 0' }}>
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <div className="progress-pct">{pct}% completado</div>
          <button className="btn-secondary" style={{ marginTop: 12 }} onClick={() => setGoalOpen(true)}>
            <i className="ri-edit-line" /> Cambiar meta
          </button>
        </div>

        <div className="reading-goal-card">
          <h3><i className="ri-book-open-line" style={{ color: 'var(--blue)' }} /> Leyendo Ahora</h3>
          <div className="goal-nums">{reading}</div>
          <div className="goal-caption">
            {reading === 1 ? 'libro en progreso' : 'libros en progreso'}
          </div>
        </div>

        <div className="reading-goal-card">
          <h3><i className="ri-bookmark-line" style={{ color: 'var(--purple)' }} /> Lista de Deseos</h3>
          <div className="goal-nums">{want}</div>
          <div className="goal-caption">
            {want === 1 ? 'libro por leer' : 'libros por leer'}
          </div>
        </div>
      </div>

      <div className="books-header">
        <div className="books-filter">
          {[
            ['all', `Todos (${books.length})`],
            ['leyendo', `Leyendo (${reading})`],
            ['completado', `Completados (${completed})`],
            ['quiero', `Lista (${want})`],
          ].map(([id, label]) => (
            <button key={id} className={`bfilter${filter === id ? ' active' : ''}`} onClick={() => setFilter(id)}>
              {label}
            </button>
          ))}
        </div>
        <button className="btn-primary" onClick={() => setModal({ open: true, bookId: null })}>
          <i className="ri-add-line" /> Añadir Libro
        </button>
      </div>

      <div className="books-grid" id="books-grid">
        {list.length === 0 ? (
          <div className="empty-state" style={{ gridColumn: '1/-1', padding: 48 }}>
            <i className="ri-book-2-line" />
            <p>{EMPTY_MSG[filter] || 'Sin libros.'}</p>
            <span>¡Añade un libro para empezar!</span>
          </div>
        ) : (
          list.map((b) => (
            <BookCard
              key={b.id}
              book={b}
              onStatus={changeStatus}
              onEdit={(id) => setModal({ open: true, bookId: id })}
              onDelete={deleteBook}
            />
          ))
        )}
      </div>

      {goalOpen && <GoalModal goal={goal} onClose={() => setGoalOpen(false)} onSave={saveGoal} />}

      <BookModal
        open={modal.open}
        book={editing}
        onClose={() => setModal({ open: false, bookId: null })}
        onSave={saveBook}
      />
    </>
  );
}

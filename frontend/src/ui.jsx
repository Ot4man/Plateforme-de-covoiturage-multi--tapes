import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Compass,
  LoaderCircle,
  MapPin,
  Mountain,
  Sun,
  Waves,
  X,
} from 'lucide-react';

export function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* Browsing still works with storage disabled. */
    }
  }, [key, value]);
  return [value, setValue];
}

export function useResource(load, deps) {
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState({ loading: true });
  useEffect(() => {
    const controller = new AbortController();
    setState({ loading: true });
    load(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setState({ data });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setState({ error: error.message });
      });
    return () => controller.abort();
  }, [...deps, revision]);
  return { ...state, retry: () => setRevision((n) => n + 1) };
}

export function Modal({ title, children, close }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement;
    dialog.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = old;
      previous?.focus();
    };
  }, []);
  return (
    <dialog
      className="modal"
      ref={ref}
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="modal-inner">
        <div className="modal-head">
          <h2 id="modal-title">{title}</h2>
          <button className="icon-btn" aria-label="Close dialog" onClick={close}>
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function Status({ loading, error, retry }) {
  if (loading)
    return (
      <div className="status" role="status">
        <LoaderCircle className="spin" size={21} /> Loading…
      </div>
    );
  if (error)
    return (
      <div className="status" role="alert">
        <span>{error}</span>
        <button className="text-btn" onClick={retry}>
          Try again
        </button>
      </div>
    );
  return null;
}

export function Empty({ icon: Icon = Compass, title, children, action, onAction }) {
  return (
    <div className="empty">
      <div className="empty-icon">
        <Icon size={25} />
      </div>
      <h3>{title}</h3>
      <p>{children}</p>
      {action && (
        <button className="secondary-btn" onClick={onAction}>
          {action}
          <ArrowRight size={16} />
        </button>
      )}
    </div>
  );
}

export function RouteCard({ route, saved, toggle, search }) {
  const Icon = { marrakech: Sun, chefchaouen: Mountain, essaouira: Waves }[route.image] || MapPin;
  return (
    <article className="route-card">
      <button
        className="card-main"
        onClick={() => search(route.from, route.to)}
        aria-label={'Find rides from ' + route.from + ' to ' + route.to}
      >
        <div className={'destination-art ' + route.image}>
          <img src={'/images/' + route.image + '.jpg'} alt="" />
          <span className="theme-chip">
            <Icon size={13} />
            {route.theme}
          </span>
        </div>
        <div className="card-copy">
          <h3>
            {route.from}
            <ArrowRight size={19} />
            {route.to}
          </h3>
          <div className="card-bottom">
            <span>Explore rides</span>
            <span className="round-arrow">
              <ArrowRight size={16} />
            </span>
          </div>
        </div>
      </button>
      <button
        className={'bookmark ' + (saved ? 'is-saved' : '')}
        aria-label={(saved ? 'Unsave ' : 'Save ') + route.from + ' to ' + route.to}
        aria-pressed={saved}
        onClick={() => toggle(route.id)}
      >
        <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
      </button>
    </article>
  );
}

export function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

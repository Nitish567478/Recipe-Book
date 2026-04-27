export default function Modal({ children, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose} role="presentation">
      <div
        className="modal-content"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <button className="modal-close" onClick={onClose} type="button" aria-label="Close">
          x
        </button>
        {children}
      </div>
    </div>
  );
}

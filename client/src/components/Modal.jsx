// A pop-up box. Click outside or press the X to close.
import { LuX } from "react-icons/lu";

export default function Modal({ title, onClose, children }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal glass" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={title}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <LuX />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

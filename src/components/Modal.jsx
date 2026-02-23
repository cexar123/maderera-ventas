import { X } from 'lucide-react';

export default function Modal({ isOpen, onClose, title, children, maxWidth = '600px' }) {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div
                className="modal-content"
                style={{ maxWidth }}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between mb-4 sm:mb-6">
                    <h3 className="text-base sm:text-lg font-bold text-white pr-2">{title}</h3>
                    <button onClick={onClose} className="btn-icon flex-shrink-0">
                        <X size={18} />
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
}

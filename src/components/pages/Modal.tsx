import React, { useEffect } from 'react';
import './Modal.css';

interface ModalProps {
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  isOpen: boolean;
  confirmText?: string;
  cancelText?: string;
}

const Modal: React.FC<ModalProps> = ({ message, onConfirm, onCancel, isOpen, confirmText, cancelText }) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    onConfirm();
  };

  const handleCancel = () => {
    onCancel();
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <p>{message}</p>
        <div className="modal-buttons">
          <button onClick={handleConfirm}>{confirmText || 'BNB'}</button>
          <button onClick={handleCancel}>{cancelText || 'Ethereum'}</button>
        </div>
      </div>
    </div>
  );
};

export default Modal;
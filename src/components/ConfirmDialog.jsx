// Silme gibi geri alınamaz işlemlerden önce kullanıcıdan onay ister.
// İşlem sürerken butonlar kilitlenir; API hatası pencerenin içinde gösterilir.
import { useEffect, useRef, useState } from 'react';
import { ErrorMessage } from './Feedback.jsx';

export default function ConfirmDialog({ title, message, confirmLabel = 'Sil', onConfirm, onClose }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const cancelRef = useRef(null);

  useEffect(() => {
    cancelRef.current?.focus();
    const handleKey = (event) => { if (event.key === 'Escape' && !busy) onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [busy, onClose]);

  async function confirm() {
    setBusy(true);
    setError(null);
    try {
      await onConfirm();
      onClose();
    } catch (failure) {
      // Örneğin 409: kayda bağlı başka kayıtlar varsa API'nin mesajı burada görünür.
      setError(failure);
      setBusy(false);
    }
  }

  return <div className="dialog-backdrop" onClick={() => !busy && onClose()}>
    <div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" onClick={(e) => e.stopPropagation()}>
      <h2 id="confirm-title">{title}</h2>
      <p className="muted">{message}</p>
      <ErrorMessage error={error} />
      <div className="form-actions">
        <button className="button danger" onClick={confirm} disabled={busy}>{busy ? 'Siliniyor…' : confirmLabel}</button>
        <button ref={cancelRef} className="button secondary" onClick={onClose} disabled={busy}>Vazgeç</button>
      </div>
    </div>
  </div>;
}

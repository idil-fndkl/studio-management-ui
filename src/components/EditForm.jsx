// Alan tanımlarından form üretir; neyin kaydedileceğini sayfanın verdiği onSave belirler.
// Gönderilmeden önce her alan kendi kuralıyla doğrulanır ve hatanın nedeni alanın altında gösterilir.
import { useState } from 'react';
import { ApiError } from '../api.js';
import { ErrorMessage } from './Feedback.jsx';
import { validateField } from '../utils/validation.js';

export default function EditForm({ initial, fields, onSave, label = 'Değişiklikleri kaydet', onCancel }) {
  const [values, setValues] = useState(initial);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const change = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    setFieldErrors((errors) => ({ ...errors, [name]: undefined }));
    setSuccess(false);
    setError(null);
  };
  async function submit(event) {
    event.preventDefault();
    setError(null); setSuccess(false);
    const form = event.currentTarget;
    const errors = {};
    for (const field of fields) {
      const message = validateField(field, values[field.name], form.elements.namedItem(field.name));
      if (message) errors[field.name] = message;
    }
    setFieldErrors(errors);
    const messages = Object.values(errors);
    if (messages.length) {
      setError(new ApiError(messages.length === 1 ? messages[0] : 'Aşağıdaki alanları düzeltin.', 400, messages.length > 1 ? messages : []));
      const first = fields.find((field) => errors[field.name]);
      form.elements.namedItem(first.name)?.focus?.();
      return;
    }
    setBusy(true);
    try { await onSave(values); setSuccess(true); }
    catch (failure) { setError(failure); }
    finally { setBusy(false); }
  }
  return <form className="edit-form" onSubmit={submit} noValidate>
    <fieldset disabled={busy}>
      <div className="form-grid">{fields.map((field) => {
        const { name, label: fieldLabel, type = 'text', options = [], help, ...rest } = field;
        const invalid = Boolean(fieldErrors[name]);
        const errorId = `${name}-error`;
        const fieldError = invalid && <small id={errorId} className="field-error" role="alert">{fieldErrors[name]}</small>;
        if (type === 'checks') return <fieldset key={name} className="checks"><legend>{fieldLabel}</legend>{options.map((option) => <label key={option.id} className="check-label"><input type="checkbox" checked={values[name].includes(option.id)} onChange={(e) => change(name, e.target.checked ? [...values[name], option.id] : values[name].filter((id) => id !== option.id))}/>{option.name}</label>)}{help && <small>{help}</small>}</fieldset>;
        if (type === 'checkbox') return <label key={name} className="check-label"><input type="checkbox" name={name} checked={values[name]} onChange={(e) => change(name, e.target.checked)}/>{fieldLabel}</label>;
        const common = { name, 'aria-invalid': invalid || undefined, 'aria-describedby': invalid ? errorId : undefined };
        return <label key={name} className={`field ${invalid ? 'has-error' : ''}`}><span>{fieldLabel}</span>{type === 'select' ? <select value={values[name]} onChange={(e) => change(name, e.target.value)} {...common} {...rest}><option value="">Seçiniz</option>{options.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}</select> : <input type={type} value={values[name]} onChange={(e) => change(name, e.target.value)} {...common} {...rest}/>} {fieldError || (help && <small>{help}</small>)}</label>;
      })}</div>
      <ErrorMessage error={error} />
      {success && <p className="success" role="status">Değişiklikler kaydedildi.</p>}
      <div className="form-actions"><button className="button primary" type="submit">{busy ? 'Kaydediliyor…' : label}</button>{onCancel && <button className="button secondary" type="button" onClick={onCancel}>Vazgeç</button>}</div>
    </fieldset>
  </form>;
}

export const nameField = { name: 'name', label: 'Üye adı', required: true, minLength: 2, maxLength: 100, autoComplete: 'off' };
export const amountField = (name, label) => ({ name, label, type: 'number', min: 0, max: 1000000, step: '0.01', required: true, inputMode: 'decimal', help: 'Türk lirası · En fazla iki ondalık basamak' });

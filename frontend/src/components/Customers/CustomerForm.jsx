import React, { useState } from 'react';
import { createCustomer } from '../../api';

const EMPTY = { full_name: '', email: '', phone: '' };

export default function CustomerForm({ onClose, onSuccess }) {
  const [form, setForm]     = useState(EMPTY);
  const [error, setError]   = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await createCustomer({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
      });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create customer.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="modal-header">
          <h3>Add Customer</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="form-error">{error}</div>}

            <div className="form-group">
              <label>Full Name *</label>
              <input name="full_name" value={form.full_name} onChange={handleChange}
                className="form-control" placeholder="e.g. Jane Smith" required />
            </div>

            <div className="form-group">
              <label>Email Address *</label>
              <input name="email" type="email" value={form.email} onChange={handleChange}
                className="form-control" placeholder="jane@example.com" required />
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <input name="phone" type="tel" value={form.phone} onChange={handleChange}
                className="form-control" placeholder="+1 555 000 0000" />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Add Customer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


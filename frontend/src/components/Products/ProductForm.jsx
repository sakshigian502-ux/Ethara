import React, { useEffect, useState } from 'react';
import { createProduct, updateProduct } from '../../api';

const EMPTY = { name: '', sku: '', price: '', quantity: '', description: '' };

export default function ProductForm({ product, onClose, onSuccess }) {
  const [form, setForm]     = useState(EMPTY);
  const [error, setError]   = useState('');
  const [saving, setSaving] = useState(false);

  const editing = Boolean(product);

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name,
        sku: product.sku,
        price: product.price,
        quantity: product.quantity,
        description: product.description || '',
      });
    } else {
      setForm(EMPTY);
    }
    setError('');
  }, [product]);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      price: parseFloat(form.price),
      quantity: parseInt(form.quantity, 10),
      description: form.description.trim() || null,
    };
    try {
      if (editing) {
        const { sku, ...updatePayload } = payload; // sku is immutable
        await updateProduct(product.id, updatePayload);
      } else {
        await createProduct(payload);
      }
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.detail || 'Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="modal-header">
          <h3>{editing ? 'Edit Product' : 'Add Product'}</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="form-error">{error}</div>}

            <div className="form-group">
              <label>Product Name *</label>
              <input name="name" value={form.name} onChange={handleChange}
                className="form-control" placeholder="e.g. Wireless Mouse" required />
            </div>

            <div className="form-group">
              <label>SKU / Code *</label>
              <input name="sku" value={form.sku} onChange={handleChange}
                className="form-control" placeholder="e.g. WM-001"
                required disabled={editing}
                style={editing ? { background: '#f1f5f9', cursor: 'not-allowed' } : {}} />
              {editing && <small style={{ color: 'var(--text-muted)', fontSize: 11 }}>SKU cannot be changed after creation</small>}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label>Price ($) *</label>
                <input name="price" type="number" step="0.01" min="0.01"
                  value={form.price} onChange={handleChange}
                  className="form-control" placeholder="0.00" required />
              </div>
              <div className="form-group">
                <label>Quantity *</label>
                <input name="quantity" type="number" min="0"
                  value={form.quantity} onChange={handleChange}
                  className="form-control" placeholder="0" required />
              </div>
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea name="description" value={form.description} onChange={handleChange}
                className="form-control" placeholder="Optional description…" rows={3} />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Update Product' : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


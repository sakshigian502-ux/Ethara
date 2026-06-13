import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCustomers, getProducts, createOrder } from '../../api';

const EMPTY_ITEM = { product_id: '', quantity: 1 };

export default function OrderForm() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [products, setProducts]   = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [items, setItems]           = useState([{ ...EMPTY_ITEM }]);
  const [error, setError]           = useState('');
  const [saving, setSaving]         = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    Promise.all([getCustomers(), getProducts()])
      .then(([cRes, pRes]) => {
        setCustomers(cRes.data);
        setProducts(pRes.data);
      })
      .catch(() => setError('Failed to load customers/products.'))
      .finally(() => setLoadingData(false));
  }, []);

  const addItem = () => setItems((prev) => [...prev, { ...EMPTY_ITEM }]);

  const removeItem = (idx) =>
    setItems((prev) => prev.filter((_, i) => i !== idx));

  const updateItem = (idx, field, value) =>
    setItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );

  const calcTotal = () =>
    items.reduce((sum, item) => {
      const product = products.find((p) => p.id === parseInt(item.product_id));
      return product && item.quantity ? sum + product.price * parseInt(item.quantity) : sum;
    }, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!customerId) { setError('Please select a customer.'); return; }
    for (const item of items) {
      if (!item.product_id) { setError('Each item must have a product selected.'); return; }
    }
    setSaving(true);
    try {
      await createOrder({
        customer_id: parseInt(customerId),
        items: items.map((i) => ({
          product_id: parseInt(i.product_id),
          quantity: parseInt(i.quantity),
        })),
      });
      navigate('/orders');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create order.');
    } finally {
      setSaving(false);
    }
  };

  if (loadingData) return <div className="loading"><div className="spinner" /> Loading…</div>;

  return (
    <div style={{ maxWidth: 680 }}>
      <div className="page-header">
        <div>
          <h2>Create Order</h2>
          <p>Select a customer and add products</p>
        </div>
        <button className="btn btn-secondary" onClick={() => navigate('/orders')}>← Back</button>
      </div>

      <div className="card">
        <div className="card-body">
          {error && <div className="form-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            {/* Customer */}
            <div className="form-group">
              <label>Customer *</label>
              <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}
                className="form-control" required>
                <option value="">— Select a customer —</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.full_name} ({c.email})</option>
                ))}
              </select>
            </div>

            {/* Items */}
            <label style={{ display: 'block', fontWeight: 600, fontSize: '12.5px', marginBottom: 8 }}>
              Order Items *
            </label>
            {items.map((item, idx) => (
              <div key={idx} className="order-item-row">
                <select
                  value={item.product_id}
                  onChange={(e) => updateItem(idx, 'product_id', e.target.value)}
                  className="form-control"
                  required
                >
                  <option value="">— Select product —</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id} disabled={p.quantity === 0}>
                      {p.name} — ${p.price.toFixed(2)} (stock: {p.quantity})
                    </option>
                  ))}
                </select>
                <input
                  type="number" min="1"
                  value={item.quantity}
                  onChange={(e) => updateItem(idx, 'quantity', e.target.value)}
                  className="form-control"
                  required
                />
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => removeItem(idx)}
                  disabled={items.length === 1}
                  title="Remove item"
                  style={{ padding: '5px 8px' }}
                >
                  ×
                </button>
              </div>
            ))}

            <button type="button" className="btn btn-secondary btn-sm" onClick={addItem}
              style={{ marginBottom: 14 }}>
              + Add Item
            </button>

            {/* Total */}
            <div className="order-total">
              Estimated Total: ${calcTotal().toFixed(2)}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}>
              <button type="button" className="btn btn-secondary" onClick={() => navigate('/orders')}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Placing Order…' : '✅ Place Order'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}


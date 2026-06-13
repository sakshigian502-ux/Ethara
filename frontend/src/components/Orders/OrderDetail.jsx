import React from 'react';

export default function OrderDetail({ order, onClose }) {
  if (!order) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal" style={{ maxWidth: 640 }}>
        <div className="modal-header">
          <h3>Order #{order.id} Details</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          {/* Customer info */}
          <div style={{ background: '#f8fafc', borderRadius: 6, padding: '12px 14px', marginBottom: 16, border: '1px solid var(--border)' }}>
            <p style={{ fontWeight: 600, marginBottom: 4 }}>Customer</p>
            {order.customer ? (
              <>
                <p>{order.customer.full_name}</p>
                <p style={{ color: 'var(--text-muted)', fontSize: 12 }}>{order.customer.email}</p>
              </>
            ) : (
              <p>Customer ID: {order.customer_id}</p>
            )}
          </div>

          {/* Meta */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
            <div style={{ background: '#f8fafc', borderRadius: 6, padding: '10px 14px', border: '1px solid var(--border)' }}>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.4px' }}>Status</p>
              <span className={`badge badge-${order.status === 'confirmed' ? 'success' : 'info'}`} style={{ marginTop: 4 }}>
                {order.status}
              </span>
            </div>
            <div style={{ background: '#f8fafc', borderRadius: 6, padding: '10px 14px', border: '1px solid var(--border)' }}>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.4px' }}>Date</p>
              <p style={{ fontWeight: 600, marginTop: 4 }}>{new Date(order.created_at).toLocaleString()}</p>
            </div>
          </div>

          {/* Items */}
          <p className="section-title">Order Items</p>
          <div className="table-wrap" style={{ marginBottom: 14 }}>
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Unit Price</th>
                  <th>Qty</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <td><strong>{item.product?.name || `Product #${item.product_id}`}</strong></td>
                    <td><code style={{ background: '#f1f5f9', padding: '2px 5px', borderRadius: 3 }}>{item.product?.sku || '—'}</code></td>
                    <td>${item.unit_price.toFixed(2)}</td>
                    <td>{item.quantity}</td>
                    <td><strong>${(item.unit_price * item.quantity).toFixed(2)}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Total */}
          <div className="order-total">
            Total: ${order.total.toFixed(2)}
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}


import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getOrders, deleteOrder } from '../../api';
import OrderDetail from './OrderDetail';

export default function OrderList() {
  const [orders, setOrders]         = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const [viewOrder, setViewOrder]   = useState(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getOrders();
      setOrders(res.data);
    } catch {
      setError('Failed to load orders.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleDelete = async (id) => {
    if (!window.confirm(`Cancel/Delete Order #${id}? Stock will NOT be restored.`)) return;
    try {
      await deleteOrder(id);
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to delete order.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Orders</h2>
          <p>Track and manage customer orders</p>
        </div>
        <Link to="/orders/new" className="btn btn-primary">+ Create Order</Link>
      </div>

      {error && <div className="form-error">{error}</div>}

      {loading ? (
        <div className="loading"><div className="spinner" /> Loading orders…</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr className="empty-row">
                  <td colSpan={7}>No orders yet. Click "+ Create Order" to place one.</td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.id}>
                    <td><strong>#{o.id}</strong></td>
                    <td>
                      {o.customer ? (
                        <span>
                          <strong>{o.customer.full_name}</strong>
                          <br />
                          <small style={{ color: 'var(--text-muted)' }}>{o.customer.email}</small>
                        </span>
                      ) : `#${o.customer_id}`}
                    </td>
                    <td>
                      <span className="badge badge-info">{o.items.length} item{o.items.length !== 1 ? 's' : ''}</span>
                    </td>
                    <td><strong>${o.total.toFixed(2)}</strong></td>
                    <td>
                      <span className={`badge badge-${o.status === 'confirmed' ? 'success' : 'info'}`}>
                        {o.status}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {new Date(o.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <div className="btn-group">
                        <button className="btn btn-ghost btn-sm" onClick={() => setViewOrder(o)}>
                          👁️ View
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(o.id)}>
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {viewOrder && (
        <OrderDetail order={viewOrder} onClose={() => setViewOrder(null)} />
      )}
    </div>
  );
}


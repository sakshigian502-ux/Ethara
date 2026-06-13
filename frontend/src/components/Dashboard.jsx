import React, { useEffect, useState } from 'react';
import { getDashboard } from '../api';

const STAT_CONFIG = [
  { key: 'total_products',  icon: '📦', label: 'Total Products'  },
  { key: 'total_customers', icon: '👥', label: 'Total Customers' },
  { key: 'total_orders',    icon: '🛒', label: 'Total Orders'    },
  { key: 'total_revenue',   icon: '💰', label: 'Total Revenue', format: (v) => `$${v.toFixed(2)}` },
];

export default function Dashboard() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    getDashboard()
      .then((r) => setData(r.data))
      .catch(() => setError('Failed to load dashboard data.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="loading"><div className="spinner" /> Loading dashboard…</div>
  );
  if (error) return <div className="form-error">{error}</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Dashboard</h2>
          <p>Overview of your inventory &amp; orders</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="stats-grid">
        {STAT_CONFIG.map(({ key, icon, label, format }) => (
          <div className="stat-card" key={key}>
            <span className="stat-icon">{icon}</span>
            <span className="stat-value">
              {format ? format(data[key] ?? 0) : (data[key] ?? 0)}
            </span>
            <span className="stat-label">{label}</span>
          </div>
        ))}
      </div>

      {/* Low Stock Alerts */}
      <p className="section-title">⚠️ Low Stock Alerts (≤ 10 units)</p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>SKU</th>
              <th>Qty in Stock</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {data.low_stock.length === 0 ? (
              <tr className="empty-row"><td colSpan={4}>🎉 All products are well stocked</td></tr>
            ) : (
              data.low_stock.map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.name}</strong></td>
                  <td><code>{p.sku}</code></td>
                  <td>{p.quantity}</td>
                  <td>
                    {p.quantity === 0
                      ? <span className="badge badge-danger">Out of Stock</span>
                      : <span className="badge badge-warning">Low Stock</span>}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}


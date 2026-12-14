import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  DollarSign,
  Package,
  ShoppingCart,
  Tag,
  Users
} from 'lucide-react';
import { useCatalog } from '../../context/CatalogContext';
import { useAuth } from '../../context/AuthContext';
import { formatPrice } from '../../utils/helpers';

export default function AdminDashboard() {
  const { products, categories, coupons } = useCatalog();
  const { allOrders, allCustomers } = useAuth();

  const stats = useMemo(() => {
    const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= 5).length;
    const outOfStockCount = products.filter((p) => (Number(p.stock) || 0) <= 0).length;

    const validOrders = allOrders.filter(
      (o) => !o.cancellation && o.trackingStage !== 'Cancelled'
    );
    const totalRevenue = validOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    const pendingOrders = validOrders.filter((o) => o.trackingStage !== 'Delivered').length;
    const activeCoupons = coupons.filter((c) => c.isActive !== false).length;

    return {
      totalProducts: products.length,
      lowStockCount,
      outOfStockCount,
      totalOrders: allOrders.length,
      pendingOrders,
      totalCustomers: allCustomers.length,
      totalRevenue,
      activeCoupons
    };
  }, [products, allOrders, allCustomers, coupons]);

  // Department catalog & revenue breakdown
  const departmentBreakdown = useMemo(() => {
    const prodCounts = {};
    const revByDept = {};
    const prodDeptMap = {};

    products.forEach((p) => {
      prodCounts[p.category] = (prodCounts[p.category] || 0) + 1;
      prodDeptMap[String(p.id)] = p.category;
    });

    allOrders.forEach((order) => {
      if (order.cancellation || order.trackingStage === 'Cancelled') return;
      (order.items || []).forEach((item) => {
        const dept = prodDeptMap[String(item.id)] || 'Other';
        revByDept[dept] = (revByDept[dept] || 0) + (Number(item.price) || 0) * (item.quantity || 1);
      });
    });

    return categories.map((cat) => ({
      name: cat.name,
      productCount: prodCounts[cat.name] || 0,
      revenue: revByDept[cat.name] || 0
    }));
  }, [products, categories, allOrders]);

  const maxDeptCount = Math.max(1, ...departmentBreakdown.map((d) => d.productCount));

  // Order status distribution for chart
  const statusChart = useMemo(() => {
    const counts = {
      Confirmed: 0,
      Packed: 0,
      Shipped: 0,
      Delivered: 0,
      Cancelled: 0,
      Returns: 0
    };
    allOrders.forEach((o) => {
      if (o.cancellation || o.trackingStage === 'Cancelled') counts.Cancelled += 1;
      else if (o.returnRequest) counts.Returns += 1;
      else if (o.trackingStage === 'Delivered') counts.Delivered += 1;
      else if (o.trackingStage === 'Shipped') counts.Shipped += 1;
      else if (o.trackingStage === 'Packed') counts.Packed += 1;
      else counts.Confirmed += 1;
    });

    const maxVal = Math.max(1, ...Object.values(counts));
    return Object.entries(counts).map(([label, value]) => ({
      label,
      value,
      heightPct: Math.max(8, Math.round((value / maxVal) * 100))
    }));
  }, [allOrders]);

  const stockAlerts = useMemo(
    () => products.filter((p) => (Number(p.stock) || 0) <= 5).slice(0, 5),
    [products]
  );

  return (
    <div className="page-enter">
      <div className="admin-page-head">
        <div>
          <h1 className="admin-page-title">Dashboard Overview</h1>
          <p className="admin-page-subtitle">
            Real-time browser store metrics synchronized across Admin &amp; Storefront.
          </p>
        </div>
        <Link to="/admin/products" className="btn btn-primary btn-sm">
          <span>Manage Products</span>
          <ArrowRight size={15} />
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span>Total Products</span>
            <span className="admin-kpi-icon">
              <Package size={18} />
            </span>
          </div>
          <div className="admin-kpi-val">{stats.totalProducts}</div>
          <div className="admin-kpi-sub">
            {stats.lowStockCount} low stock · {stats.outOfStockCount} out of stock
          </div>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span>Demo Orders</span>
            <span className="admin-kpi-icon">
              <ShoppingCart size={18} />
            </span>
          </div>
          <div className="admin-kpi-val">{stats.totalOrders}</div>
          <div className="admin-kpi-sub">{stats.pendingOrders} active in fulfillment</div>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span>Registered Customers</span>
            <span className="admin-kpi-icon">
              <Users size={18} />
            </span>
          </div>
          <div className="admin-kpi-val">{stats.totalCustomers}</div>
          <div className="admin-kpi-sub">Local demo profiles registered</div>
        </div>

        <div className="admin-kpi-card admin-kpi-accent">
          <div className="admin-kpi-top">
            <span>Demo Revenue</span>
            <span className="admin-kpi-icon">
              <DollarSign size={18} />
            </span>
          </div>
          <div className="admin-kpi-val">{formatPrice(stats.totalRevenue)}</div>
          <div className="admin-kpi-sub">{stats.activeCoupons} active promo coupons</div>
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="admin-two-col">
        <div className="surface-card">
          <div className="admin-card-head">
            <div>
              <h2>Catalog Distribution by Department</h2>
              <p>Product count and demo sales across all {categories.length} departments</p>
            </div>
            <Link to="/admin/categories" className="btn btn-ghost btn-sm">
              Categories
            </Link>
          </div>

          <div className="admin-hbar-list">
            {departmentBreakdown.map((dept) => {
              const widthPct = Math.round((dept.productCount / maxDeptCount) * 100);
              return (
                <div key={dept.name} className="admin-hbar-row">
                  <div className="admin-hbar-labels">
                    <span>{dept.name}</span>
                    <span>
                      {dept.productCount} items
                      {dept.revenue > 0 ? ` · ${formatPrice(dept.revenue)}` : ''}
                    </span>
                  </div>
                  <div className="admin-hbar-track">
                    <div className="admin-hbar-fill" style={{ width: `${widthPct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="surface-card">
          <div className="admin-card-head">
            <div>
              <h2>Order Fulfillment Overview</h2>
              <p>Current demo order pipeline by stage</p>
            </div>
            <Link to="/admin/orders" className="btn btn-ghost btn-sm">
              All Orders
            </Link>
          </div>

          <div className="admin-vbar-chart" role="img" aria-label="Order status distribution chart">
            {statusChart.map((bar) => (
              <div key={bar.label} className="admin-vbar-col">
                <div className="admin-vbar-val">{bar.value}</div>
                <div className="admin-vbar-track">
                  <div
                    className={`admin-vbar-fill ${
                      bar.label === 'Cancelled'
                        ? 'is-danger'
                        : bar.label === 'Returns'
                        ? 'is-accent'
                        : ''
                    }`}
                    style={{ height: `${bar.value === 0 ? 4 : bar.heightPct}%` }}
                  />
                </div>
                <div className="admin-vbar-label">{bar.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity & Low Stock Alerts */}
      <div className="admin-two-col" style={{ marginTop: 24 }}>
        <div className="surface-card">
          <div className="admin-card-head">
            <div>
              <h2>Recent Demo Orders</h2>
              <p>Latest customer checkouts</p>
            </div>
            <Link to="/admin/orders" className="btn btn-outline btn-sm">
              Manage Orders
            </Link>
          </div>

          {allOrders.length === 0 ? (
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              No demo orders placed yet. Orders created at checkout appear here immediately.
            </p>
          ) : (
            <div className="admin-activity-list">
              {allOrders.slice(0, 5).map((order) => (
                <div key={order.id} className="admin-activity-row">
                  <div>
                    <strong style={{ color: 'var(--color-primary)' }}>{order.id}</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {order.customerName} · {order.items?.length || 0} item(s)
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <strong>{formatPrice(order.total)}</strong>
                    <div>
                      <span
                        className={`badge ${
                          order.cancellation
                            ? 'badge-danger'
                            : order.returnRequest
                            ? 'badge-warning'
                            : 'badge-success'
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="surface-card">
          <div className="admin-card-head">
            <div>
              <h2>Inventory &amp; Coupon Alerts</h2>
              <p>Low-stock products and active promotions</p>
            </div>
            <Link to="/admin/inventory" className="btn btn-outline btn-sm">
              Update Stock
            </Link>
          </div>

          {stockAlerts.length === 0 ? (
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              All catalog products currently have healthy stock (&gt; 5 units).
            </p>
          ) : (
            <div className="admin-activity-list">
              {stockAlerts.map((item) => (
                <div key={item.id} className="admin-activity-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <AlertTriangle
                      size={16}
                      color={(Number(item.stock) || 0) <= 0 ? 'var(--danger)' : 'var(--warning)'}
                    />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{item.title}</div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        {item.category}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`badge ${
                      (Number(item.stock) || 0) <= 0 ? 'badge-danger' : 'badge-warning'
                    }`}
                  >
                    {(Number(item.stock) || 0) <= 0 ? 'Out of Stock' : `${item.stock} left`}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div
            style={{
              marginTop: 16,
              paddingTop: 14,
              borderTop: '1px solid var(--border-color)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.86rem' }}>
              <Tag size={15} color="var(--color-primary)" />
              <span>
                <strong>{stats.activeCoupons}</strong> of <strong>{coupons.length}</strong> coupons
                active
              </span>
            </div>
            <Link to="/admin/coupons" className="btn btn-ghost btn-sm">
              Manage Coupons
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

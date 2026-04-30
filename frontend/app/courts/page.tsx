'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../lib/axios';

export default function CourtsPage() {
  const router = useRouter();
  const [courts, setCourts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) { router.push('/login'); return; }
    setUser(JSON.parse(userData));
    fetchCourts();
  }, [page]);

  const fetchCourts = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/courts?page=${page}&limit=6&name=${search}`);
      setCourts(res.data.data);
      setTotalPages(res.data.totalPages);
      setTotal(res.data.total);
    } catch {
      router.push('/login');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push('/login');
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  return (
    <div style={{ minHeight: '100vh', background: '#f0fdf4' }}>
      {/* Navbar */}
      <nav className="navbar navbar-green navbar-expand-lg">
        <div className="container">
          <span className="navbar-brand fw-bold text-white fs-4">
            🏸 Badminton Booking
          </span>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            {user?.role === 'admin' && (
              <button
                className="btn btn-warning btn-sm fw-semibold"
                onClick={() => router.push('/admin/courts')}
              >
                ⚙️ Quản lý sân
              </button>
            )}
            <button
              className="btn btn-sm fw-semibold"
              style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '1px solid rgba(255,255,255,0.4)' }}
              onClick={() => router.push('/my-bookings')}
            >
              📋 Lịch của tôi
            </button>
            <div className="d-flex align-items-center gap-2 ms-2">
              <div style={{
                width: 34, height: 34, borderRadius: '50%',
                background: 'rgba(255,255,255,0.25)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', fontWeight: 700, fontSize: 14
              }}>
                {user?.fullName?.charAt(0)}
              </div>
              <span className="text-white fw-semibold d-none d-md-inline" style={{ fontSize: 14 }}>
                {user?.fullName}
              </span>
            </div>
            <button
              className="btn btn-sm"
              style={{ background: 'rgba(220,38,38,0.8)', color: 'white', border: 'none' }}
              onClick={handleLogout}
            >
              Đăng xuất
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Banner */}
      <div className="hero-banner">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-8">
              <h1 className="fw-bold mb-2" style={{ fontSize: '2rem' }}>
                Đặt sân cầu lông dễ dàng 🏸
              </h1>
              <p style={{ opacity: 0.9, fontSize: '1.05rem' }}>
                Chọn sân, chọn giờ, tận hưởng trận đấu của bạn!
              </p>
            </div>
            <div className="col-md-4 text-end d-none d-md-block">
              <div className="stat-card d-inline-block">
                <div style={{ fontSize: '2rem', fontWeight: 800, color: '#16a34a' }}>{total}</div>
                <div style={{ color: '#6b7280', fontSize: 13 }}>Sân hiện có</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container pb-5">
        {/* Search */}
        <div className="row mb-4">
          <div className="col-md-6">
            <div className="input-group">
              <span className="input-group-text" style={{ background: 'white', border: '2px solid #bbf7d0', borderRight: 'none' }}>
                🔍
              </span>
              <input
                type="text"
                className="form-control search-box"
                style={{ borderLeft: 'none' }}
                placeholder="Tìm kiếm theo tên sân..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchCourts()}
              />
              <button
                className="btn btn-green"
                style={{ borderRadius: '0 8px 8px 0' }}
                onClick={fetchCourts}
              >
                Tìm kiếm
              </button>
            </div>
          </div>
        </div>

        {/* Courts Grid */}
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border" style={{ color: '#16a34a', width: 48, height: 48 }}></div>
            <p className="mt-3" style={{ color: '#16a34a' }}>Đang tải danh sách sân...</p>
          </div>
        ) : courts.length === 0 ? (
          <div className="text-center py-5">
            <div style={{ fontSize: 64 }}>🏸</div>
            <h5 className="mt-3 text-muted">Không tìm thấy sân nào</h5>
          </div>
        ) : (
          <>
            <div className="row g-4">
              {courts.map((court) => (
                <div key={court.id} className="col-md-4 d-flex">
                  <div style={{
                    background: 'white',
                    borderRadius: 16,
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    width: '100%',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                    transition: 'all 0.3s',
                  }}
                    className="court-card"
                  >
                    {/* Header xanh */}
                    <div style={{
                      background: 'linear-gradient(135deg, #15803d, #22c55e)',
                      padding: '20px',
                    }}>
                      <div className="d-flex justify-content-between align-items-start">
                        <div>
                          <div style={{ fontSize: 32 }}>🏟️</div>
                          <h5 className="text-white fw-bold mb-0 mt-1">{court.name}</h5>
                        </div>
                        <span className={court.isAvailable ? 'badge-available' : 'badge-unavailable'}>
                          {court.isAvailable ? '✓ Hoạt động' : '✗ Tạm đóng'}
                        </span>
                      </div>
                    </div>

                    {/* Detail - tự giãn */}
                    <div style={{ padding: '16px 20px', flex: 1 }}>
                      <div className="d-flex flex-column gap-2">
                        <div className="d-flex align-items-center gap-2" style={{ color: '#6b7280', fontSize: 14 }}>
                          <span>📍</span><span>{court.location}</span>
                        </div>
                        <div className="d-flex align-items-center gap-2" style={{ color: '#6b7280', fontSize: 14 }}>
                          <span>🏸</span>
                          <span>{court.courtType === 'double' ? 'Sân đôi' : 'Sân đơn'}</span>
                        </div>
                        {court.description && (
                          <div className="d-flex align-items-start gap-2" style={{ color: '#6b7280', fontSize: 14 }}>
                            <span>📝</span><span>{court.description}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Giá + nút - luôn ở dưới */}
                    <div style={{ padding: '0 20px 20px' }}>
                      <div className="price-tag mb-3">
                        💰 {formatPrice(court.pricePerHour)} / giờ
                      </div>
                      <button
                        className="btn btn-green w-100"
                        onClick={() => router.push(`/booking/${court.id}`)}
                        disabled={!court.isAvailable}
                        style={{ opacity: court.isAvailable ? 1 : 0.5 }}
                      >
                        {court.isAvailable ? '🏸 Đặt sân ngay' : '🔧 Sân tạm đóng'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <nav className="mt-5">
                <ul className="pagination justify-content-center">
                  <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                    <button className="page-link" style={{ color: '#16a34a' }} onClick={() => setPage(page - 1)}>← Trước</button>
                  </li>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <li key={p} className={`page-item ${page === p ? 'active' : ''}`}>
                      <button
                        className="page-link"
                        style={page === p ? { background: '#16a34a', borderColor: '#16a34a' } : { color: '#16a34a' }}
                        onClick={() => setPage(p)}
                      >
                        {p}
                      </button>
                    </li>
                  ))}
                  <li className={`page-item ${page === totalPages ? 'disabled' : ''}`}>
                    <button className="page-link" style={{ color: '#16a34a' }} onClick={() => setPage(page + 1)}>Sau →</button>
                  </li>
                </ul>
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  );
}
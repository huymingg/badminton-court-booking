'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../lib/axios';

export default function MyBookingsPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    if (!localStorage.getItem('token')) { router.push('/login'); return; }
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await api.get('/bookings/my');
      setBookings(res.data);
    } catch {
      router.push('/login');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id: string) => {
    if (!confirm('Bạn có chắc muốn hủy booking này không?')) return;
    setCancellingId(id);
    try {
      await api.patch(`/bookings/${id}/cancel`);
      fetchBookings();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Hủy thất bại');
    } finally {
      setCancellingId(null);
    }
  };

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('vi-VN', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });

  const formatTime = (dateStr: string) =>
    new Date(dateStr).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'CONFIRMED': return { bg: '#dcfce7', color: '#16a34a', border: '#bbf7d0', label: '✓ Đã xác nhận' };
      case 'CANCELLED': return { bg: '#fee2e2', color: '#dc2626', border: '#fecaca', label: '✗ Đã hủy' };
      default: return { bg: '#fef9c3', color: '#ca8a04', border: '#fde68a', label: '⏳ Chờ xác nhận' };
    }
  };

  const pending = bookings.filter(b => b.status !== 'CANCELLED');
  const cancelled = bookings.filter(b => b.status === 'CANCELLED');

  if (loading) return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center" style={{ background: '#f0fdf4' }}>
      <div className="spinner-border" style={{ color: '#16a34a' }}></div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: '#f0fdf4' }}>
      {/* Navbar */}
      <nav className="navbar navbar-green navbar-expand-lg">
        <div className="container">
          <span className="navbar-brand fw-bold text-white fs-4">🏸 Badminton Booking</span>
          <button
            className="btn btn-sm"
            style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '1px solid rgba(255,255,255,0.4)' }}
            onClick={() => router.push('/courts')}
          >
            ← Quay lại
          </button>
        </div>
      </nav>

      {/* Hero */}
      <div className="hero-banner">
        <div className="container">
          <h2 className="fw-bold mb-1">📋 Lịch đặt sân của tôi</h2>
          <p style={{ opacity: 0.9 }}>Quản lý tất cả lịch đặt sân của bạn</p>
          <div className="d-flex gap-3 mt-3">
            <div className="stat-card d-inline-block">
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#16a34a' }}>{pending.length}</div>
              <div style={{ color: '#6b7280', fontSize: 12 }}>Đang hoạt động</div>
            </div>
            <div className="stat-card d-inline-block">
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#dc2626' }}>{cancelled.length}</div>
              <div style={{ color: '#6b7280', fontSize: 12 }}>Đã hủy</div>
            </div>
            <div className="stat-card d-inline-block">
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#16a34a' }}>{bookings.length}</div>
              <div style={{ color: '#6b7280', fontSize: 12 }}>Tổng booking</div>
            </div>
          </div>
        </div>
      </div>

      <div className="container pb-5">
        {bookings.length === 0 ? (
          <div className="text-center py-5">
            <div style={{ fontSize: 64 }}>🏸</div>
            <h5 className="mt-3 text-muted">Bạn chưa có lịch đặt sân nào</h5>
            <button className="btn btn-green mt-3" onClick={() => router.push('/courts')}>
              Đặt sân ngay
            </button>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            {bookings.map((booking) => {
              const status = getStatusStyle(booking.status);
              return (
                <div
                  key={booking.id}
                  className="card border-0 shadow-sm"
                  style={{ borderRadius: 16, overflow: 'hidden' }}
                >
                  <div className="d-flex">
                    {/* Stripe màu trái */}
                    <div style={{ width: 6, background: status.color, flexShrink: 0 }} />

                    <div className="card-body p-4 flex-grow-1">
                      <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                        <div>
                          <h5 className="fw-bold mb-1">
                            🏟️ {booking.court?.name || 'Sân cầu lông'}
                          </h5>
                          <p className="text-muted mb-0" style={{ fontSize: 14 }}>
                            📍 {booking.court?.location}
                          </p>
                        </div>
                        <span
                          style={{
                            background: status.bg,
                            color: status.color,
                            border: `1px solid ${status.border}`,
                            borderRadius: 20,
                            padding: '4px 12px',
                            fontSize: 13,
                            fontWeight: 600,
                          }}
                        >
                          {status.label}
                        </span>
                      </div>

                      <hr style={{ borderColor: '#e5e7eb' }} />

                      <div className="row g-3">
                        <div className="col-md-4">
                          <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 4 }}>📅 NGÀY ĐẶT</div>
                          <div className="fw-semibold" style={{ fontSize: 14 }}>
                            {formatDate(booking.startTime)}
                          </div>
                        </div>
                        <div className="col-md-4">
                          <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 4 }}>⏰ THỜI GIAN</div>
                          <div className="fw-semibold" style={{ fontSize: 14 }}>
                            {formatTime(booking.startTime)} — {formatTime(booking.endTime)}
                          </div>
                        </div>
                        <div className="col-md-4">
                          <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 4 }}>💰 TỔNG TIỀN</div>
                          <div className="fw-bold" style={{ fontSize: 14, color: '#16a34a' }}>
                            {formatPrice(booking.totalPrice)}
                          </div>
                        </div>
                      </div>

                      {booking.notes && (
                        <div className="mt-2 p-2" style={{ background: '#f9fafb', borderRadius: 8, fontSize: 13, color: '#6b7280' }}>
                          📝 {booking.notes}
                        </div>
                      )}

                      {booking.status !== 'CANCELLED' && (
                        <div className="mt-3">
                          <button
                            className="btn btn-sm"
                            style={{
                              background: '#fee2e2', color: '#dc2626',
                              border: '1px solid #fecaca', borderRadius: 8,
                              fontWeight: 600
                            }}
                            onClick={() => handleCancel(booking.id)}
                            disabled={cancellingId === booking.id}
                          >
                            {cancellingId === booking.id ? '⏳ Đang hủy...' : '✗ Hủy booking'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
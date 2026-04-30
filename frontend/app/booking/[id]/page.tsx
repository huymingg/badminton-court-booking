'use client';
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import api from '../../../lib/axios';

export default function BookingPage() {
  const router = useRouter();
  const { id } = useParams();
  const [court, setCourt] = useState<any>(null);
  const [schedule, setSchedule] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    startTime: '08:00',
    endTime: '09:00',
    notes: '',
  });

  // Tạo danh sách giờ theo 30 phút từ 6:00 đến 22:00
  const timeSlots = Array.from({ length: 33 }, (_, i) => {
    const hour = Math.floor(i / 2) + 6;
    const minute = i % 2 === 0 ? '00' : '30';
    return `${hour.toString().padStart(2, '0')}:${minute}`;
  }).filter(t => t <= '22:00');

  useEffect(() => {
    if (!localStorage.getItem('token')) { router.push('/login'); return; }
    fetchCourt();
  }, []);

  useEffect(() => {
    if (form.date) fetchSchedule();
  }, [form.date]);

  const fetchCourt = async () => {
    try {
      const res = await api.get(`/courts/${id}`);
      setCourt(res.data);
    } catch {
      router.push('/courts');
    } finally {
      setLoading(false);
    }
  };

  const fetchSchedule = async () => {
    try {
      const res = await api.get(`/bookings/schedule/${id}?date=${form.date}`);
      setSchedule(res.data);
    } catch {}
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      await api.post('/bookings', {
        courtId: id,
        startTime: `${form.date}T${form.startTime}:00`,
        endTime: `${form.date}T${form.endTime}:00`,
        notes: form.notes,
      });
      setSuccess('Đặt sân thành công! 🎉');
      fetchSchedule();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Đặt sân thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (dateStr: string) =>
    new Date(dateStr).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  const calcTotal = () => {
    if (!court) return 0;
    const start = new Date(`2000-01-01T${form.startTime}`);
    const end = new Date(`2000-01-01T${form.endTime}`);
    const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    return hours > 0 ? hours * court.pricePerHour : 0;
  };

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

      <div className="container py-4">
        <div className="row g-4">
          {/* Form đặt sân */}
          <div className="col-md-7">
            <div className="card border-0 shadow-sm" style={{ borderRadius: 16 }}>
              <div style={{
                background: 'linear-gradient(135deg, #15803d, #22c55e)',
                padding: '24px', borderRadius: '16px 16px 0 0'
              }}>
                <h4 className="text-white fw-bold mb-1">🏟️ {court?.name}</h4>
                <p className="mb-0" style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14 }}>
                  📍 {court?.location} &nbsp;|&nbsp; 🏸 {court?.courtType === 'double' ? 'Sân đôi' : 'Sân đơn'}
                </p>
              </div>

              <div className="card-body p-4">
                {success && (
                  <div className="alert alert-success d-flex align-items-center gap-2">
                    <span>✅</span> {success}
                  </div>
                )}
                {error && (
                  <div className="alert alert-danger d-flex align-items-center gap-2">
                    <span>❌</span> {error}
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">📅 Ngày đặt sân</label>
                    <input
                      type="date"
                      className="form-control search-box"
                      value={form.date}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setForm({ ...form, date: e.target.value })}
                      required
                    />
                  </div>

                  <div className="row g-3 mb-3">
                    <div className="col-6">
                      <label className="form-label fw-semibold">⏰ Giờ bắt đầu</label>
                      <select
                        className="form-select search-box"
                        value={form.startTime}
                        onChange={(e) => {
                          const start = e.target.value;
                          const startIndex = timeSlots.indexOf(start);
                          const endTime = timeSlots[startIndex + 2] || timeSlots[timeSlots.length - 1];
                          setForm({ ...form, startTime: start, endTime });
                        }}
                        required
                      >
                        {timeSlots.slice(0, -1).map(t => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-6">
                      <label className="form-label fw-semibold">⏰ Giờ kết thúc</label>
                      <select
                        className="form-select search-box"
                        value={form.endTime}
                        onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                        required
                      >
                        {timeSlots
                          .filter(t => t > form.startTime)
                          .map(t => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                      </select>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">📝 Ghi chú (tuỳ chọn)</label>
                    <textarea
                      className="form-control search-box"
                      rows={2}
                      placeholder="Ví dụ: mang theo vợt, cần thuê vợt..."
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    />
                  </div>

                  <div className="price-tag mb-4 d-flex justify-content-between align-items-center">
                    <span>💰 Tổng tiền dự kiến</span>
                    <span style={{ fontSize: '1.2rem' }}>{formatPrice(calcTotal())}</span>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-green w-100"
                    style={{ padding: '12px', fontSize: '1rem' }}
                    disabled={submitting}
                  >
                    {submitting ? '⏳ Đang đặt sân...' : '🏸 Xác nhận đặt sân'}
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Cột phải - Lịch + QR */}
          <div className="col-md-5">
            {/* Lịch đã đặt */}
            <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: 16 }}>
              <div className="card-body p-4">
                <h5 className="fw-bold mb-3">
                  📋 Lịch đã đặt ngày {form.date}
                </h5>
                {schedule.length === 0 ? (
                  <div className="text-center py-4">
                    <div style={{ fontSize: 40 }}>✅</div>
                    <p className="text-muted mt-2">Chưa có lịch nào trong ngày này</p>
                  </div>
                ) : (
                  <div className="d-flex flex-column gap-2">
                    {schedule.map((b) => (
                      <div key={b.id} style={{
                        background: '#fee2e2', border: '1px solid #fecaca',
                        borderRadius: 10, padding: '10px 14px',
                      }}>
                        <div className="fw-semibold" style={{ color: '#dc2626' }}>
                          🕐 {formatTime(b.startTime)} — {formatTime(b.endTime)}
                        </div>
                        <div style={{ color: '#6b7280', fontSize: 13 }}>Đã được đặt</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* QR Thanh toán */}
            <div className="card border-0 shadow-sm" style={{ borderRadius: 16, overflow: 'hidden' }}>
              <div style={{ background: 'linear-gradient(135deg, #15803d, #22c55e)', padding: '16px 20px' }}>
                <h5 className="text-white fw-bold mb-0">💳 Thanh toán chuyển khoản</h5>
              </div>
              <div className="card-body p-4 text-center">
                <img
                  src={`https://img.vietqr.io/image/ICB-98882666-compact2.png?amount=${calcTotal()}&addInfo=${encodeURIComponent(`Dat san ${court?.name} ${form.date} ${form.startTime}-${form.endTime}`)}&accountName=${encodeURIComponent('NHAM MINH HUY')}`}
                  alt="QR Thanh toán"
                  style={{ width: '100%', maxWidth: 240, borderRadius: 12, border: '3px solid #dcfce7' }}
                />
                <div className="mt-3 text-start">
                  <div className="d-flex justify-content-between py-2" style={{ borderBottom: '1px solid #e5e7eb' }}>
                    <span style={{ color: '#6b7280', fontSize: 13 }}>Ngân hàng</span>
                    <span className="fw-semibold" style={{ fontSize: 13 }}>VietinBank</span>
                  </div>
                  <div className="d-flex justify-content-between py-2" style={{ borderBottom: '1px solid #e5e7eb' }}>
                    <span style={{ color: '#6b7280', fontSize: 13 }}>Số tài khoản</span>
                    <span className="fw-semibold" style={{ fontSize: 13 }}>98882666</span>
                  </div>
                  <div className="d-flex justify-content-between py-2" style={{ borderBottom: '1px solid #e5e7eb' }}>
                    <span style={{ color: '#6b7280', fontSize: 13 }}>Chủ tài khoản</span>
                    <span className="fw-semibold" style={{ fontSize: 13 }}>NHÂM MINH HUY</span>
                  </div>
                  <div className="d-flex justify-content-between py-2">
                    <span style={{ color: '#6b7280', fontSize: 13 }}>Số tiền</span>
                    <span className="fw-bold" style={{ fontSize: 14, color: '#16a34a' }}>
                      {formatPrice(calcTotal())}
                    </span>
                  </div>
                  <div className="mt-2 p-2" style={{ background: '#f0fdf4', borderRadius: 8, fontSize: 12, color: '#6b7280' }}>
                    📝 Nội dung: <strong>Dat san {court?.name} {form.date} {form.startTime}-{form.endTime}</strong>
                  </div>
                </div>
                <p className="mt-3 mb-0" style={{ fontSize: 12, color: '#6b7280' }}>
                  Quét mã QR bằng app ngân hàng bất kỳ để thanh toán
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
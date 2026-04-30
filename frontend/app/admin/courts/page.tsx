'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../../lib/axios';

export default function AdminCourtsPage() {
  const router = useRouter();
  const [courts, setCourts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editCourt, setEditCourt] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    location: '',
    courtType: 'double',
    pricePerHour: '',
    description: '',
    isAvailable: true,
  });

  useEffect(() => {
    const user = localStorage.getItem('user');
    if (!user) { router.push('/login'); return; }
    const parsed = JSON.parse(user);
    if (parsed.role !== 'admin') { router.push('/courts'); return; }
    fetchCourts();
  }, []);

  const fetchCourts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/courts?limit=100');
      setCourts(res.data.data);
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditCourt(null);
    setForm({ name: '', location: '', courtType: 'double', pricePerHour: '', description: '', isAvailable: true });
    setShowModal(true);
  };

  const openEdit = (court: any) => {
    setEditCourt(court);
    setForm({
      name: court.name,
      location: court.location,
      courtType: court.courtType,
      pricePerHour: court.pricePerHour,
      description: court.description || '',
      isAvailable: court.isAvailable,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editCourt) {
        await api.patch(`/courts/${editCourt.id}`, { ...form, pricePerHour: +form.pricePerHour });
      } else {
        await api.post('/courts', { ...form, pricePerHour: +form.pricePerHour });
      }
      setShowModal(false);
      fetchCourts();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Có lỗi xảy ra');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Bạn có chắc muốn xóa "${name}" không?`)) return;
    try {
      await api.delete(`/courts/${id}`);
      fetchCourts();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Xóa thất bại');
    }
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  return (
    <div style={{ minHeight: '100vh', background: '#f0fdf4' }}>
      {/* Navbar */}
      <nav className="navbar navbar-green navbar-expand-lg">
        <div className="container">
          <span className="navbar-brand fw-bold text-white fs-4">🏸 Badminton Booking</span>
          <div className="d-flex gap-2">
            <button
              className="btn btn-sm"
              style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '1px solid rgba(255,255,255,0.4)' }}
              onClick={() => router.push('/courts')}
            >
              ← Về trang chủ
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <div className="hero-banner">
        <div className="container d-flex justify-content-between align-items-center">
          <div>
            <h2 className="fw-bold mb-1">⚙️ Quản lý sân cầu lông</h2>
            <p style={{ opacity: 0.9 }}>Thêm, sửa, xóa sân — chỉ dành cho Admin</p>
          </div>
          <button className="btn btn-warning fw-bold px-4" onClick={openCreate}>
            + Thêm sân mới
          </button>
        </div>
      </div>

      <div className="container pb-5">
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border" style={{ color: '#16a34a' }}></div>
          </div>
        ) : (
          <div className="card border-0 shadow-sm" style={{ borderRadius: 16 }}>
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead style={{ background: '#f0fdf4' }}>
                  <tr>
                    <th className="px-4 py-3">Tên sân</th>
                    <th className="py-3">Địa điểm</th>
                    <th className="py-3">Loại sân</th>
                    <th className="py-3">Giá/giờ</th>
                    <th className="py-3">Trạng thái</th>
                    <th className="py-3 text-center">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {courts.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-5 text-muted">
                        Chưa có sân nào. Bấm "+ Thêm sân mới" để bắt đầu!
                      </td>
                    </tr>
                  ) : courts.map((court) => (
                    <tr key={court.id}>
                      <td className="px-4 py-3 fw-semibold">🏟️ {court.name}</td>
                      <td className="py-3">📍 {court.location}</td>
                      <td className="py-3">{court.courtType === 'double' ? 'Sân đôi' : 'Sân đơn'}</td>
                      <td className="py-3 fw-bold" style={{ color: '#16a34a' }}>{formatPrice(court.pricePerHour)}</td>
                      <td className="py-3">
                        <span style={{
                          background: court.isAvailable ? '#dcfce7' : '#fee2e2',
                          color: court.isAvailable ? '#16a34a' : '#dc2626',
                          border: `1px solid ${court.isAvailable ? '#bbf7d0' : '#fecaca'}`,
                          borderRadius: 20, padding: '3px 10px', fontSize: 12, fontWeight: 600
                        }}>
                          {court.isAvailable ? '✓ Hoạt động' : '✗ Tạm đóng'}
                        </span>
                      </td>
                      <td className="py-3 text-center">
                        <button
                          className="btn btn-sm me-2"
                          style={{ background: '#dbeafe', color: '#1d4ed8', border: 'none', borderRadius: 8 }}
                          onClick={() => openEdit(court)}
                        >
                          ✏️ Sửa
                        </button>
                        <button
                          className="btn btn-sm"
                          style={{ background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: 8 }}
                          onClick={() => handleDelete(court.id, court.name)}
                        >
                          🗑️ Xóa
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Modal thêm/sửa sân */}
      {showModal && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
          }}
          onClick={(e) => e.target === e.currentTarget && setShowModal(false)}
        >
          <div className="card border-0 shadow-lg" style={{ width: 500, borderRadius: 16, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ background: 'linear-gradient(135deg, #15803d, #22c55e)', padding: '20px 24px', borderRadius: '16px 16px 0 0' }}>
              <h5 className="text-white fw-bold mb-0">
                {editCourt ? '✏️ Sửa thông tin sân' : '+ Thêm sân mới'}
              </h5>
            </div>
            <div className="card-body p-4">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Tên sân</label>
                  <input
                    type="text" className="form-control search-box"
                    placeholder="VD: Sân cầu lông số 1"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Địa điểm</label>
                  <input
                    type="text" className="form-control search-box"
                    placeholder="VD: Quận 1, TP.HCM"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    required
                  />
                </div>
                <div className="row g-3 mb-3">
                  <div className="col-6">
                    <label className="form-label fw-semibold">Loại sân</label>
                    <select
                      className="form-select search-box"
                      value={form.courtType}
                      onChange={(e) => setForm({ ...form, courtType: e.target.value })}
                    >
                      <option value="double">Sân đôi</option>
                      <option value="single">Sân đơn</option>
                    </select>
                  </div>
                  <div className="col-6">
                    <label className="form-label fw-semibold">Giá/giờ (VNĐ)</label>
                    <input
                      type="number" className="form-control search-box"
                      placeholder="VD: 100000"
                      value={form.pricePerHour}
                      onChange={(e) => setForm({ ...form, pricePerHour: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Mô tả</label>
                  <textarea
                    className="form-control search-box" rows={2}
                    placeholder="VD: Sân tiêu chuẩn, có đèn chiếu sáng"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>
                <div className="mb-4">
                  <div className="form-check form-switch">
                    <input
                      className="form-check-input" type="checkbox"
                      checked={form.isAvailable}
                      onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                    />
                    <label className="form-check-label fw-semibold">Sân đang hoạt động</label>
                  </div>
                </div>
                <div className="d-flex gap-2">
                  <button type="button" className="btn btn-light flex-grow-1" onClick={() => setShowModal(false)}>
                    Hủy
                  </button>
                  <button type="submit" className="btn btn-green flex-grow-1" disabled={submitting}>
                    {submitting ? '⏳ Đang lưu...' : editCourt ? '💾 Cập nhật' : '+ Thêm sân'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
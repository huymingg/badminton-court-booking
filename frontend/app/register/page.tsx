'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../lib/axios';
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '', fullName: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/register', form);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      router.push('/courts');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Đăng ký thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #15803d 0%, #16a34a 50%, #22c55e 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        {/* Logo */}
        <div className="text-center mb-4">
          <div style={{ fontSize: 56 }}>🏸</div>
          <h2 className="text-white fw-bold mt-2">Badminton Booking</h2>
          <p style={{ color: 'rgba(255,255,255,0.8)' }}>Tạo tài khoản miễn phí</p>
        </div>

        {/* Card */}
        <div className="card border-0 shadow-lg" style={{ borderRadius: 20 }}>
          <div className="card-body p-4">
            <h4 className="fw-bold mb-4 text-center" style={{ color: '#15803d' }}>
              Đăng ký tài khoản
            </h4>

            {error && (
              <div className="alert alert-danger d-flex align-items-center gap-2" style={{ borderRadius: 10 }}>
                <span>❌</span> {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-semibold" style={{ color: '#374151' }}>Họ và tên</label>
                <div className="input-group">
                  <span className="input-group-text" style={{ background: '#f0fdf4', border: '2px solid #bbf7d0', borderRight: 'none' }}>
                    👤
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Nhập họ và tên"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    style={{ border: '2px solid #bbf7d0', borderLeft: 'none', borderRadius: '0 8px 8px 0' }}
                    required
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold" style={{ color: '#374151' }}>Email</label>
                <div className="input-group">
                  <span className="input-group-text" style={{ background: '#f0fdf4', border: '2px solid #bbf7d0', borderRight: 'none' }}>
                    📧
                  </span>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="Nhập email của bạn"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    style={{ border: '2px solid #bbf7d0', borderLeft: 'none', borderRadius: '0 8px 8px 0' }}
                    required
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold" style={{ color: '#374151' }}>Số điện thoại</label>
                <div className="input-group">
                  <span className="input-group-text" style={{ background: '#f0fdf4', border: '2px solid #bbf7d0', borderRight: 'none' }}>
                    📱
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Nhập số điện thoại"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    style={{ border: '2px solid #bbf7d0', borderLeft: 'none', borderRadius: '0 8px 8px 0' }}
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="form-label fw-semibold" style={{ color: '#374151' }}>Mật khẩu</label>
                <div className="input-group">
                  <span className="input-group-text" style={{ background: '#f0fdf4', border: '2px solid #bbf7d0', borderRight: 'none' }}>
                    🔒
                  </span>
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Nhập mật khẩu"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    style={{ border: '2px solid #bbf7d0', borderLeft: 'none', borderRadius: '0 8px 8px 0' }}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-green w-100"
                style={{ padding: '12px', fontSize: '1rem' }}
                disabled={loading}
              >
                {loading ? '⏳ Đang đăng ký...' : '🎉 Tạo tài khoản'}
              </button>
            </form>

            <hr style={{ borderColor: '#e5e7eb', margin: '20px 0' }} />

            <p className="text-center mb-0" style={{ color: '#6b7280' }}>
              Đã có tài khoản?{' '}
              <Link href="/login" style={{ color: '#16a34a', fontWeight: 600 }}>
                Đăng nhập ngay
              </Link>
            </p>
          </div>
        </div>

        <p className="text-center mt-3" style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13 }}>
          © 2026 Badminton Booking. All rights reserved.
        </p>
      </div>
    </div>
  );
}
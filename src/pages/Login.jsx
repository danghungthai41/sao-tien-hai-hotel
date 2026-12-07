// TUẦN 7 – Đăng nhập & phân quyền
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { LogIn } from 'lucide-react'
import { useHotel } from '../context/HotelContext'
import { ROLES } from '../data/seed'
import { Logo } from '../components/Art'

const DEMO = [
  { u: 'admin', p: 'admin123', role: 'admin' },
  { u: 'letan', p: '123456', role: 'reception' },
  { u: 'buongphong', p: '123456', role: 'housekeeping' },
]

export default function Login() {
  const { user, login, notify } = useHotel()
  const nav = useNavigate()
  const [f, setF] = useState({ u: '', p: '' })
  if (user) return <Navigate to={user.role === 'housekeeping' ? '/admin/housekeeping' : '/admin'} replace />

  const submit = (e) => {
    e.preventDefault()
    const s = login(f.u.trim(), f.p)
    if (!s) return notify('Sai tên đăng nhập hoặc mật khẩu', 'error')
    notify(`Xin chào ${s.name}!`)
    nav(s.role === 'housekeeping' ? '/admin/housekeeping' : '/admin')
  }

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: 'linear-gradient(170deg,#3F7FA0 0%,#0E4D64 55%,#0A3A4C 100%)', padding: 20 }}>
      <div className="card" style={{ width: 'min(420px,100%)', padding: 30 }}>
        <div className="brand" style={{ color: 'var(--navy)', padding: 0, marginBottom: 18 }}>
          <Logo size={40} />
          <div>Sao Hải Tiến<small style={{ color: 'var(--muted)' }}>Đăng nhập hệ thống quản lý</small></div>
        </div>
        <form className="grid" onSubmit={submit}>
          <label className="field">Tên đăng nhập<input value={f.u} onChange={(e) => setF({ ...f, u: e.target.value })} autoFocus /></label>
          <label className="field">Mật khẩu<input type="password" value={f.p} onChange={(e) => setF({ ...f, p: e.target.value })} /></label>
          <button className="btn block"><LogIn size={16} /> Đăng nhập</button>
        </form>
        <div className="mt small">
          <div className="muted mb" style={{ marginBottom: 6 }}>Tài khoản demo (bấm để điền):</div>
          {DEMO.map((d) => (
            <button key={d.u} type="button" className="btn ghost sm" style={{ marginRight: 6, marginBottom: 6 }} onClick={() => setF({ u: d.u, p: d.p })}>
              {ROLES[d.role]}: {d.u}
            </button>
          ))}
        </div>
        <div className="mt small"><Link to="/">← Về website khách sạn</Link></div>
      </div>
    </div>
  )
}

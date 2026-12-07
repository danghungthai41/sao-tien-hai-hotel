import { useEffect, useState } from 'react'
import { NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, BedDouble, CalendarCheck, ConciergeBell, UtensilsCrossed, Sparkles,
  Users, BarChart3, Globe, Tags, Settings, LogOut, GraduationCap, RotateCcw, Menu, X,
} from 'lucide-react'
import { useHotel } from '../context/HotelContext'
import { ROLES } from '../data/seed'
import { Logo } from './Art'

// Menu quản trị – mỗi mục gắn với tuần thực hiện và quyền truy cập
export const MENU = [
  { to: '/admin', label: 'Tổng quan', icon: LayoutDashboard, week: 8, roles: ['admin', 'reception', 'housekeeping'], end: true },
  { to: '/admin/rooms', label: 'Phòng & loại phòng', icon: BedDouble, week: 2, roles: ['admin', 'reception'] },
  { to: '/admin/bookings', label: 'Đặt phòng', icon: CalendarCheck, week: 3, roles: ['admin', 'reception'] },
  { to: '/admin/frontdesk', label: 'Lễ tân & khách hàng', icon: ConciergeBell, week: 4, roles: ['admin', 'reception'] },
  { to: '/admin/services', label: 'Dịch vụ & hóa đơn', icon: UtensilsCrossed, week: 5, roles: ['admin', 'reception'] },
  { to: '/admin/housekeeping', label: 'Buồng phòng & bảo trì', icon: Sparkles, week: 6, roles: ['admin', 'reception', 'housekeeping'] },
  { to: '/admin/staff', label: 'Nhân sự & phân quyền', icon: Users, week: 7, roles: ['admin'] },
  { to: '/admin/reports', label: 'Báo cáo & đánh giá', icon: BarChart3, week: 8, roles: ['admin'] },
  { to: '/admin/pricing', label: 'Giá mùa & khuyến mãi', icon: Tags, week: 9, roles: ['admin'] },
  { to: '/admin/settings', label: 'Cài đặt, sao lưu & kiểm thử', icon: Settings, week: 10, roles: ['admin'] },
]

export function canAccess(user, path) {
  const item = [...MENU].sort((a, b) => b.to.length - a.to.length).find((m) => path.startsWith(m.to))
  return !item || item.roles.includes(user.role)
}

export default function AdminLayout() {
  const { user, logout, resetData, ask } = useHotel()
  const nav = useNavigate()
  const loc = useLocation()
  const [open, setOpen] = useState(false)

  // Đóng menu ngăn kéo khi chuyển trang (điện thoại / máy tính bảng)
  useEffect(() => { setOpen(false) }, [loc.pathname])
  useEffect(() => {
    if (!open) return
    const h = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [open])

  if (!user) return <Navigate to="/login" replace />
  const current = [...MENU].sort((a, b) => b.to.length - a.to.length).find((m) => loc.pathname.startsWith(m.to))

  return (
    <div className={`admin ${open ? 'open' : ''}`}>
      <div className="backdrop" onClick={() => setOpen(false)} />
      <aside className="sidebar" aria-label="Menu quản trị">
        <div className="brand">
          <Logo size={38} light />
          <div style={{ flex: 1 }}>Sao Hải Tiến<small>Quản lý khách sạn</small></div>
          <button className="x menu-close" style={{ color: '#CFE4EA' }} onClick={() => setOpen(false)} aria-label="Đóng menu"><X size={20} /></button>
        </div>
        <div className="nav-group">Vận hành</div>
        <nav className="nav">
          {MENU.filter((m) => m.roles.includes(user.role)).map((m) => (
            <NavLink key={m.to} to={m.to} end={m.end}>
              <m.icon size={18} /> {m.label} <span className="wk">T{m.week}</span>
            </NavLink>
          ))}
        </nav>
        <div className="nav-group">Khác</div>
        <nav className="nav">
          <NavLink to="/" end><Globe size={18} /> Website khách sạn <span className="wk">T1</span></NavLink>
          <NavLink to="/tien-do"><GraduationCap size={18} /> Tiến độ thực tập</NavLink>
          {user.role === 'admin' && (
            <a href="#" onClick={(e) => { e.preventDefault(); ask('Khôi phục toàn bộ dữ liệu mẫu? Mọi thay đổi sẽ bị xóa.', { danger: true }).then((ok) => ok && resetData()) }}>
              <RotateCcw size={18} /> Khôi phục dữ liệu mẫu
            </a>
          )}
        </nav>
      </aside>
      <div className="main">
        <header className="topbar">
          <div className="row" style={{ flexWrap: 'nowrap', minWidth: 0 }}>
            <button className="icon-btn menu-btn" onClick={() => setOpen(true)} aria-label="Mở menu"><Menu size={20} /></button>
            <div style={{ minWidth: 0 }}>
              <div className="bold" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{current?.label || 'Quản trị'}</div>
              <div className="muted small date">
                {new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })}
              </div>
            </div>
          </div>
          <div className="who">
            <div className="avatar" title={user.name}>{user.name.split(' ').pop()[0]}</div>
            <div className="name">
              <div className="bold small">{user.name}</div>
              <div className="muted" style={{ fontSize: 12 }}>{ROLES[user.role]}</div>
            </div>
            <button className="btn ghost sm" onClick={() => { logout(); nav('/login') }} aria-label="Đăng xuất">
              <LogOut size={15} /> <span className="logout-text">Đăng xuất</span>
            </button>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

import { NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, BedDouble, CalendarCheck, ConciergeBell, UtensilsCrossed, Sparkles,
  Users, BarChart3, Globe, Tags, Settings, LogOut, GraduationCap, RotateCcw,
} from 'lucide-react'
import { useHotel } from '../context/HotelContext'
import { ROLES } from '../data/seed'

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
  if (!user) return <Navigate to="/login" replace />

  return (
    <div className="admin">
      <aside className="sidebar">
        <div className="brand">
          <div className="logo">⭐</div>
          <div>Sao Hải Tiến<small>Hệ thống quản lý khách sạn</small></div>
        </div>
        <div className="nav-group">Nghiệp vụ</div>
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
        <div className="topbar">
          <div className="muted small">
            {new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })}
          </div>
          <div className="row">
            <div className="avatar">{user.name.split(' ').pop()[0]}</div>
            <div>
              <div className="bold small">{user.name}</div>
              <div className="muted" style={{ fontSize: 12 }}>{ROLES[user.role]}</div>
            </div>
            <button className="btn ghost sm" onClick={() => { logout(); nav('/login') }}><LogOut size={15} /> Đăng xuất</button>
          </div>
        </div>
        <div className="content">
          <Outlet />
        </div>
      </div>
    </div>
  )
}

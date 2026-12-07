import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useHotel } from './context/HotelContext'
import AdminLayout, { canAccess } from './components/AdminLayout'
import { Toast, ConfirmDialog } from './components/ui'

import Home from './pages/public/Home'
import BookingPage from './pages/public/BookingPage'
import Lookup from './pages/public/Lookup'
import Login from './pages/Login'
import Progress from './pages/Progress'

import Dashboard from './pages/admin/Dashboard'
import Rooms from './pages/admin/Rooms'
import Bookings from './pages/admin/Bookings'
import FrontDesk from './pages/admin/FrontDesk'
import Services from './pages/admin/Services'
import Housekeeping from './pages/admin/Housekeeping'
import Staff from './pages/admin/Staff'
import Reports from './pages/admin/Reports'
import Pricing from './pages/admin/Pricing'
import SettingsPage from './pages/admin/Settings'

// Chặn truy cập trang không đúng quyền (Tuần 7 – phân quyền)
function Guard({ children }) {
  const { user } = useHotel()
  const loc = useLocation()
  if (user && !canAccess(user, loc.pathname)) {
    return <div className="card empty">Tài khoản <b>{user.name}</b> không có quyền truy cập chức năng này.</div>
  }
  return children
}

// Gắn nhãn cột cho từng ô bảng để trên điện thoại bảng hiển thị thành thẻ (xem index.css)
function useTableLabels() {
  useEffect(() => {
    const label = () => {
      document.querySelectorAll('.table-wrap table:not(.keep) tbody td:not([data-l])').forEach((td) => {
        const head = td.closest('table').querySelector('thead tr')
        let i = 0
        let p = td
        while ((p = p.previousElementSibling)) i += p.colSpan || 1
        td.dataset.l = head?.cells[i]?.textContent?.trim() || ''
      })
    }
    label()
    const mo = new MutationObserver(label)
    mo.observe(document.body, { childList: true, subtree: true })
    return () => mo.disconnect()
  }, [])
}

export default function App() {
  useTableLabels()
  return (
    <>
      <Routes>
        {/* Tuần 1: Website giới thiệu – phía khách hàng */}
        <Route path="/" element={<Home />} />
        <Route path="/dat-phong" element={<BookingPage />} />
        <Route path="/tra-cuu" element={<Lookup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/tien-do" element={<Progress />} />

        {/* Khu vực quản trị */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="rooms" element={<Guard><Rooms /></Guard>} />
          <Route path="bookings" element={<Guard><Bookings /></Guard>} />
          <Route path="frontdesk" element={<Guard><FrontDesk /></Guard>} />
          <Route path="services" element={<Guard><Services /></Guard>} />
          <Route path="housekeeping" element={<Guard><Housekeeping /></Guard>} />
          <Route path="staff" element={<Guard><Staff /></Guard>} />
          <Route path="reports" element={<Guard><Reports /></Guard>} />
          <Route path="pricing" element={<Guard><Pricing /></Guard>} />
          <Route path="settings" element={<Guard><SettingsPage /></Guard>} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toast />
      <ConfirmDialog />
    </>
  )
}

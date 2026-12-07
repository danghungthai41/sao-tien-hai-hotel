import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Phone, Mail, MapPin, Clock, Menu, X } from 'lucide-react'
import { useHotel } from '../context/HotelContext'
import { WEEKS } from '../data/project'
import { Logo, RoomArt } from './Art'

const SECTIONS = [
  { id: 'phong', label: 'Phòng' },
  { id: 'dich-vu', label: 'Dịch vụ' },
  { id: 'danh-gia', label: 'Đánh giá' },
  { id: 'lien-he', label: 'Liên hệ' },
]

export function PublicNav() {
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  const nav = useNavigate()
  useEffect(() => { setOpen(false) }, [loc.pathname])

  // Cuộn tới một phần của trang chủ (từ trang khác thì về trang chủ trước)
  const goto = (id) => (e) => {
    e.preventDefault()
    setOpen(false)
    const scroll = () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    if (loc.pathname !== '/') { nav('/'); setTimeout(scroll, 80) } else scroll()
  }

  return (
    <header className="pub-nav">
      <div className="in">
        <Link to="/" className="brand" aria-label="Trang chủ Sao Hải Tiến">
          <Logo size={38} />
          <div>Sao Hải Tiến<small>Khách sạn biển Hải Tiến</small></div>
        </Link>
        <nav className="pub-links">
          {SECTIONS.map((s) => <a key={s.id} className="hide-m" href={`#${s.id}`} onClick={goto(s.id)}>{s.label}</a>)}
          <Link to="/tra-cuu" className="hide-m">Tra cứu</Link>
          <Link to="/login" className="btn ghost sm">Nhân viên</Link>
          <Link to="/dat-phong" className="btn sun sm">Đặt phòng</Link>
          <button className="icon-btn pub-menu-btn" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Menu">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </nav>
      </div>
      <div className={`mobile-menu ${open ? 'open' : ''}`}>
        {SECTIONS.map((s) => <a key={s.id} href={`#${s.id}`} onClick={goto(s.id)}>{s.label}</a>)}
        <Link to="/tra-cuu">Tra cứu đặt phòng</Link>
        <Link to="/tien-do">Tiến độ thực tập</Link>
        <Link to="/login">Đăng nhập nhân viên</Link>
      </div>
    </header>
  )
}

export function PublicFooter() {
  const { hotel: HOTEL } = useHotel()
  return (
    <footer className="footer" id="lien-he">
      <div className="container grid g3">
        <div>
          <div className="row" style={{ marginBottom: 12 }}>
            <Logo size={40} light />
            <h4 className="serif" style={{ fontSize: 22, margin: 0 }}>{HOTEL.name}</h4>
          </div>
          <p className="small" style={{ maxWidth: 320 }}>{HOTEL.slogan}. Cách bãi tắm vài bước chân, hợp cho gia đình, nhóm bạn và khách đoàn.</p>
        </div>
        <div className="small">
          <h4>Liên hệ</h4>
          <p className="row"><MapPin size={16} /> {HOTEL.address}</p>
          <p className="row"><Phone size={16} /> Hotline: {HOTEL.hotline}</p>
          <p className="row"><Mail size={16} /> {HOTEL.email}</p>
          <p className="row"><Clock size={16} /> Nhận phòng từ {HOTEL.checkInTime}, trả phòng trước {HOTEL.checkOutTime}</p>
        </div>
        <div className="small">
          <h4>Đồ án thực tập</h4>
          <p>Sinh viên Đặng Hùng Thái, MSSV 2410060099<br />Lớp 24TXTHC1<br />Giảng viên hướng dẫn: Nguyễn Kim Hưng</p>
          <Link to="/tien-do" style={{ color: 'var(--sun)', fontWeight: 600 }}>Xem tiến độ {WEEKS.length} tuần</Link>
        </div>
      </div>
      <div className="container small" style={{ borderTop: '1px solid rgba(255,255,255,.1)', marginTop: 32, paddingTop: 16, opacity: .7 }}>
        © {new Date().getFullYear()} {HOTEL.name}. Website xây dựng bằng ReactJS phục vụ đồ án thực tập.
      </div>
    </footer>
  )
}

export function RoomImage({ type, height = 180 }) {
  return (
    <div className="room-img" style={{ height }}>
      <RoomArt type={type} />
      <span className="tag">{type.view} · {type.area} m²</span>
    </div>
  )
}

import { Link } from 'react-router-dom'
import { Phone, Mail, MapPin, Clock } from 'lucide-react'
import { useHotel } from '../context/HotelContext'
import { WEEKS } from '../data/project'

export function PublicNav() {
  return (
    <header className="pub-nav">
      <div className="in">
        <Link to="/" className="brand">
          <div className="logo">⭐</div>
          <div>Sao Hải Tiến<small>Hotel · Biển Hải Tiến</small></div>
        </Link>
        <nav className="pub-links">
          <a className="hide-m" href="#/" onClick={(e) => { e.preventDefault(); document.getElementById('phong')?.scrollIntoView({ behavior: 'smooth' }) }}>Phòng</a>
          <a className="hide-m" href="#/" onClick={(e) => { e.preventDefault(); document.getElementById('dich-vu')?.scrollIntoView({ behavior: 'smooth' }) }}>Dịch vụ</a>
          <a className="hide-m" href="#/" onClick={(e) => { e.preventDefault(); document.getElementById('lien-he')?.scrollIntoView({ behavior: 'smooth' }) }}>Liên hệ</a>
          <Link to="/tra-cuu" className="hide-m">Tra cứu đặt phòng</Link>
          <Link to="/login" className="btn ghost sm">Nhân viên</Link>
          <Link to="/dat-phong" className="btn sun sm">Đặt phòng</Link>
        </nav>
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
          <h4 className="serif" style={{ fontSize: 22 }}>{HOTEL.name}</h4>
          <p className="small">{HOTEL.slogan}. Cách bờ biển vài bước chân, phù hợp nghỉ dưỡng gia đình, nhóm bạn và khách đoàn.</p>
        </div>
        <div className="small">
          <h4>Liên hệ</h4>
          <p className="row"><MapPin size={16} /> {HOTEL.address}</p>
          <p className="row"><Phone size={16} /> Hotline: {HOTEL.hotline}</p>
          <p className="row"><Mail size={16} /> {HOTEL.email}</p>
          <p className="row"><Clock size={16} /> Nhận phòng {HOTEL.checkInTime} · Trả phòng {HOTEL.checkOutTime}</p>
        </div>
        <div className="small">
          <h4>Đồ án thực tập</h4>
          <p>Sinh viên: <b>Đặng Hùng Thái</b> – MSSV 2410060099<br />Lớp 24TXTHC1<br />GVHD: Nguyễn Kim Hưng</p>
          <Link to="/tien-do" style={{ color: '#f4a259' }}>Xem tiến độ {WEEKS.length} tuần →</Link>
        </div>
      </div>
      <div className="container small" style={{ borderTop: '1px solid rgba(255,255,255,.1)', marginTop: 30, paddingTop: 16, opacity: .7 }}>
        © {new Date().getFullYear()} {HOTEL.name}. Website xây dựng bằng ReactJS phục vụ đồ án thực tập.
      </div>
    </footer>
  )
}

export function RoomImage({ type, height = 170 }) {
  return (
    <div
      className="room-img"
      style={{
        height,
        background: `linear-gradient(160deg, ${type.color} 0%, ${type.color}cc 45%, #0b3954 100%)`,
      }}
    >
      <svg viewBox="0 0 200 80" style={{ position: 'absolute', right: 10, top: 14, width: 120, opacity: .35 }}>
        <rect x="10" y="40" width="120" height="26" rx="6" fill="#fff" />
        <rect x="10" y="28" width="34" height="16" rx="5" fill="#fff" />
        <rect x="50" y="28" width="34" height="16" rx="5" fill="#fff" />
        <rect x="6" y="20" width="6" height="50" rx="2" fill="#fff" />
        <circle cx="170" cy="22" r="12" fill="#ffd59e" />
        <path d="M140 64 q10 -8 20 0 t20 0 t20 0" stroke="#fff" strokeWidth="3" fill="none" />
      </svg>
      <span className="tag">{type.view} · {type.area} m²</span>
    </div>
  )
}

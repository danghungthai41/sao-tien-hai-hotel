// TUẦN 8 – Dashboard tổng quan cho quản lý / lễ tân
import { Link } from 'react-router-dom'
import { BedDouble, LogIn, LogOut, Wallet, Clock, Sparkles } from 'lucide-react'
import { useHotel } from '../../context/HotelContext'
import { PageHead, Stat, Badge, BOOKING_STATUS } from '../../components/ui'
import RoomMap, { Legend } from '../../components/RoomMap'
import { fmtDateTime, money, today, shortMoney } from '../../utils/format'

export default function Dashboard() {
  const { db, user, guest } = useHotel()
  const T = today()
  const month = T.slice(0, 7)
  const counts = db.rooms.reduce((a, r) => ({ ...a, [r.status]: (a[r.status] || 0) + 1 }), {})
  const occ = Math.round(((counts.occupied || 0) / db.rooms.length) * 100)
  const arrivals = db.bookings.filter((b) => b.checkIn === T && ['confirmed', 'pending'].includes(b.status))
  const departures = db.bookings.filter((b) => b.checkOut <= T && b.status === 'checked_in')
  const pending = db.bookings.filter((b) => b.status === 'pending')
  const revMonth = db.invoices.filter((i) => i.paidAt.slice(0, 7) === month).reduce((s, i) => s + i.total, 0)
  const openTasks = db.tasks.filter((t) => t.status !== 'done').length

  if (user.role === 'housekeeping') {
    return (
      <>
        <PageHead title={`Xin chào, ${user.name}`} desc="Bạn có các công việc buồng phòng cần xử lý." />
        <div className="grid g3 mb">
          <Stat icon={Sparkles} label="Công việc chưa xong" value={openTasks} color="#8a67d1" />
          <Stat icon={BedDouble} label="Phòng đang dọn" value={counts.cleaning || 0} />
          <Stat icon={BedDouble} label="Phòng bảo trì" value={counts.maintenance || 0} color="#d64545" />
        </div>
        <Link className="btn" to="/admin/housekeeping">Mở bảng công việc</Link>
      </>
    )
  }

  return (
    <>
      <PageHead week={8} title="Tổng quan hôm nay" desc="Tình hình vận hành khách sạn theo thời gian thực" >
        <Link className="btn" to="/admin/frontdesk">Mở quầy lễ tân</Link>
      </PageHead>
      <div className="grid g4 mb">
        <Stat icon={BedDouble} label={`Công suất phòng (${counts.occupied || 0}/${db.rooms.length})`} value={occ + '%'} />
        <Stat icon={LogIn} label="Khách đến hôm nay" value={arrivals.length} color="#e9a03b" />
        <Stat icon={LogOut} label="Khách cần trả phòng" value={departures.length} color="#3c7dd9" />
        <Stat icon={Wallet} label="Doanh thu tháng này" value={shortMoney(revMonth)} color="#2a9d8f" />
      </div>

      <div className="grid split" style={{ gridTemplateColumns: 'minmax(0,2fr) minmax(0,1fr)', alignItems: 'start' }}>
        <div className="card">
          <div className="row between mb"><h3 style={{ margin: 0 }}>Sơ đồ phòng</h3><Legend counts={counts} /></div>
          <RoomMap rooms={db.rooms} />
        </div>
        <div className="grid">
          <div className="card">
            <div className="row between"><h3>Chờ xác nhận ({pending.length})</h3><Link to="/admin/bookings" className="small">Xem tất cả</Link></div>
            {pending.slice(0, 5).map((b) => (
              <div key={b.id} className="row between small" style={{ padding: '6px 0', borderBottom: '1px solid var(--line)' }}>
                <span><b>{guest(b.guestId)?.name}</b><br /><span className="muted">{b.code} · P.{b.roomId}</span></span>
                <Badge status={b.status} map={BOOKING_STATUS} />
              </div>
            ))}
            {!pending.length && <div className="muted small">Không có đơn chờ.</div>}
          </div>
          <div className="card">
            <h3>Khách đến hôm nay</h3>
            {arrivals.map((b) => (
              <div key={b.id} className="small" style={{ padding: '6px 0', borderBottom: '1px solid var(--line)' }}>
                <b>P.{b.roomId}</b> – {guest(b.guestId)?.name} <span className="muted">({b.adults} NL)</span>
              </div>
            ))}
            {!arrivals.length && <div className="muted small">Không có khách đến.</div>}
          </div>
          <div className="card">
            <h3><Clock size={16} /> Hoạt động gần đây</h3>
            {(db.logs || []).slice(0, 6).map((l) => (
              <div key={l.id} className="small" style={{ padding: '5px 0', borderBottom: '1px solid var(--line)' }}>
                {l.text}<br /><span className="muted">{l.by} · {fmtDateTime(l.at)}</span>
              </div>
            ))}
            {!(db.logs || []).length && <div className="muted small">Chưa có hoạt động.</div>}
          </div>
        </div>
      </div>
      <div className="small muted mt">Tổng doanh thu đã thu: {money(db.invoices.reduce((s, i) => s + i.total, 0))}</div>
    </>
  )
}

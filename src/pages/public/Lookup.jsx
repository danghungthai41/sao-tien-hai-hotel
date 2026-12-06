// TUẦN 3 – Tra cứu / hủy đặt phòng cho khách
import { useState } from 'react'
import { useHotel } from '../../context/HotelContext'
import { PublicNav, PublicFooter } from '../../components/PublicLayout'
import { Badge, BOOKING_STATUS } from '../../components/ui'
import { fmtDate, money } from '../../utils/format'

export default function Lookup() {
  const { db, ask, guest, roomType, bill, cancelBooking, notify } = useHotel()
  const [code, setCode] = useState('')
  const [phone, setPhone] = useState('')
  const [foundId, setFoundId] = useState(null)

  const found = db.bookings.find((b) => b.id === foundId)

  const search = (e) => {
    e.preventDefault()
    const b = db.bookings.find((x) => x.code.toUpperCase() === code.trim().toUpperCase() && guest(x.guestId)?.phone === phone.replace(/\s/g, ''))
    if (!b) { setFoundId(null); return notify('Không tìm thấy đặt phòng khớp mã và số điện thoại', 'error') }
    setFoundId(b.id)
  }

  return (
    <>
      <PublicNav />
      <div className="container section" style={{ maxWidth: 680 }}>
        <div className="section-title"><div className="eyebrow">Tra cứu</div><h2 className="serif">Kiểm tra đặt phòng của bạn</h2></div>
        <form className="card grid g3" onSubmit={search} style={{ alignItems: 'end' }}>
          <label className="field">Mã đặt phòng<input value={code} onChange={(e) => setCode(e.target.value)} placeholder="SHTxxxxxx" /></label>
          <label className="field">Số điện thoại<input value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
          <button className="btn">Tra cứu</button>
        </form>
        {found && (
          <div className="card mt">
            <div className="row between"><h3 style={{ margin: 0 }}>{found.code}</h3><Badge status={found.status} map={BOOKING_STATUS} /></div>
            <table className="mt">
              <tbody>
                <tr><td>Khách</td><td className="right">{guest(found.guestId)?.name}</td></tr>
                <tr><td>Hạng phòng</td><td className="right">{roomType(found.typeId)?.name}</td></tr>
                <tr><td>Thời gian</td><td className="right">{fmtDate(found.checkIn)} → {fmtDate(found.checkOut)}</td></tr>
                <tr><td>Tạm tính</td><td className="right price">{money(bill(found).total)}</td></tr>
              </tbody>
            </table>
            {['pending', 'confirmed'].includes(found.status) && (
              <button className="btn danger mt" onClick={() => { ask('Bạn chắc chắn muốn hủy đặt phòng?', { danger: true, okText: 'Hủy đặt phòng' }).then((ok) => { if (ok) { cancelBooking(found.id, 'Khách tự hủy qua website'); notify('Đã hủy đặt phòng') } }) }}>
                Hủy đặt phòng
              </button>
            )}
          </div>
        )}
        <p className="small muted mt">Gợi ý demo: đặt một phòng ở trang “Đặt phòng”, sau đó dùng mã nhận được để tra cứu.</p>
      </div>
      <PublicFooter />
    </>
  )
}

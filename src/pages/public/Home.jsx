// TUẦN 1 – Website giới thiệu khách sạn (phía khách hàng)
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Waves, Utensils, Bike, Car, Wifi, PartyPopper, Users, BedDouble, Send } from 'lucide-react'
import { useHotel } from '../../context/HotelContext'
import { PublicNav, PublicFooter, RoomImage } from '../../components/PublicLayout'
import { Stars } from '../../components/ui'
import { addDays, fmtDate, money, today } from '../../utils/format'

export default function Home() {
  const { db, hotel: HOTEL, freeRooms, addReview, notify } = useHotel()
  const nav = useNavigate()
  const [q, setQ] = useState({ ci: today(), co: addDays(today(), 1), guests: 2, type: '' })
  const [rv, setRv] = useState({ guestName: '', rating: 5, comment: '' })

  const search = (e) => {
    e.preventDefault()
    if (q.co <= q.ci) return notify('Ngày trả phòng phải sau ngày nhận phòng', 'error')
    nav(`/dat-phong?ci=${q.ci}&co=${q.co}&guests=${q.guests}&type=${q.type}`)
  }

  const avgRating = (db.reviews.reduce((s, r) => s + r.rating, 0) / (db.reviews.length || 1)).toFixed(1)

  const features = [
    { icon: Waves, t: 'Sát biển Hải Tiến', d: 'Bãi biển dài, cát mịn, nước trong – chỉ vài phút đi bộ.' },
    { icon: Utensils, t: 'Nhà hàng hải sản', d: 'Hải sản tươi đánh bắt trong ngày, BBQ ngoài trời.' },
    { icon: Bike, t: 'Thuê xe đạp / xe máy', d: 'Khám phá làng chài, đền Trạng Quỳnh, chợ Hải Tiến.' },
    { icon: Car, t: 'Đưa đón tận nơi', d: 'Xe đón ga/TP Thanh Hóa, đặt trước qua lễ tân.' },
    { icon: Wifi, t: 'Wifi miễn phí', d: 'Phủ sóng toàn bộ khách sạn, tốc độ cao.' },
    { icon: PartyPopper, t: 'Khách đoàn & sự kiện', d: 'Nhận tổ chức team building, tiệc, karaoke.' },
  ]

  return (
    <>
      <PublicNav />
      <section className="hero">
        <div className="container">
          <div className="eyebrow" style={{ color: '#ffe2bd' }}>Khu du lịch sinh thái biển Hải Tiến · Thanh Hóa</div>
          <h1 className="serif">{HOTEL.name} – {HOTEL.slogan}</h1>
          <p>Đặt phòng trực tuyến chỉ trong 1 phút, nhận mã xác nhận ngay. Giá tốt nhất khi đặt trực tiếp tại website.</p>
          <form className="search-box" onSubmit={search}>
            <label className="field">Nhận phòng<input type="date" value={q.ci} min={today()} onChange={(e) => setQ({ ...q, ci: e.target.value, co: e.target.value >= q.co ? addDays(e.target.value, 1) : q.co })} /></label>
            <label className="field">Trả phòng<input type="date" value={q.co} min={addDays(q.ci, 1)} onChange={(e) => setQ({ ...q, co: e.target.value })} /></label>
            <label className="field">Số khách<input type="number" min={1} max={10} value={q.guests} onChange={(e) => setQ({ ...q, guests: e.target.value })} /></label>
            <label className="field">Loại phòng
              <select value={q.type} onChange={(e) => setQ({ ...q, type: e.target.value })}>
                <option value="">Tất cả</option>
                {db.roomTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </label>
            <button className="btn sun">Kiểm tra phòng trống</button>
          </form>
        </div>
      </section>

      <section className="section">
        <div className="container grid g2" style={{ alignItems: 'center', gap: 40 }}>
          <div>
            <div className="eyebrow">Về chúng tôi</div>
            <h2 className="serif" style={{ fontSize: 34, color: 'var(--navy)' }}>Kỳ nghỉ yên bình bên bờ biển xứ Thanh</h2>
            <p className="muted">
              {HOTEL.name} nằm trong Khu du lịch sinh thái biển Hải Tiến (Hoằng Hóa, Thanh Hóa) – bãi biển được mệnh danh là “ngôi sao đang lên” của du lịch xứ Thanh với bờ cát dài, nước sạch và không khí trong lành.
              Khách sạn có {db.rooms.length} phòng thuộc {db.roomTypes.length} hạng, nhiều phòng hướng biển, đáp ứng nhu cầu nghỉ dưỡng của gia đình, nhóm bạn và khách đoàn.
            </p>
            <div className="grid g3 mt">
              <div className="card"><div className="price">{db.rooms.length}</div><div className="small muted">Phòng nghỉ</div></div>
              <div className="card"><div className="price">{avgRating}★</div><div className="small muted">Đánh giá TB</div></div>
              <div className="card"><div className="price">24/7</div><div className="small muted">Lễ tân</div></div>
            </div>
          </div>
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <iframe
              title="Bản đồ khách sạn Sao Hải Tiến"
              className="map-frame"
              style={{ borderRadius: 0, height: 360 }}
              loading="lazy"
              src={`https://maps.google.com/maps?q=${HOTEL.mapLat},${HOTEL.mapLng}&z=16&output=embed`}
            />
          </div>
        </div>
      </section>

      <section className="section alt" id="phong">
        <div className="container">
          <div className="section-title">
            <div className="eyebrow">Hạng phòng</div>
            <h2 className="serif">Chọn phòng cho kỳ nghỉ của bạn</h2>
            <p className="muted">Số phòng trống được cập nhật theo thời gian thực cho đêm nay.</p>
          </div>
          <div className="grid g3">
            {db.roomTypes.map((t) => {
              const free = freeRooms(today(), addDays(today(), 1), t.id).length
              return (
                <div className="room-card" key={t.id}>
                  <RoomImage type={t} />
                  <div className="body">
                    <h3 style={{ margin: 0 }}>{t.name}</h3>
                    <div className="small muted row"><Users size={14} /> {t.capacity} người · <BedDouble size={14} /> {t.beds}</div>
                    <div className="small">{t.description}</div>
                    <div className="chips">{t.amenities.slice(0, 4).map((a) => <span key={a} className="chip">{a}</span>)}</div>
                    <div className="row between" style={{ marginTop: 'auto' }}>
                      <div><span className="price">{money(t.price)}</span><span className="small muted">/đêm</span></div>
                      <span className={`badge ${free ? 'available' : 'maintenance'}`}>{free ? `Còn ${free} phòng` : 'Hết phòng'}</span>
                    </div>
                    <button className="btn block" disabled={!free} onClick={() => nav(`/dat-phong?type=${t.id}`)}>Đặt ngay</button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="section" id="dich-vu">
        <div className="container">
          <div className="section-title">
            <div className="eyebrow">Tiện ích & dịch vụ</div>
            <h2 className="serif">Mọi thứ cho một kỳ nghỉ trọn vẹn</h2>
          </div>
          <div className="grid g3">
            {features.map((f) => (
              <div className="feature" key={f.t}>
                <div className="ic"><f.icon size={26} /></div>
                <h3>{f.t}</h3>
                <div className="muted small">{f.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="container grid g2" style={{ gap: 30 }}>
          <div>
            <div className="eyebrow">Khách hàng nói gì</div>
            <h2 className="serif" style={{ color: 'var(--navy)' }}>Đánh giá từ khách lưu trú</h2>
            {db.reviews.slice(0, 4).map((r) => (
              <div className="card mb" key={r.id}>
                <div className="row between"><b>{r.guestName}</b><Stars n={r.rating} /></div>
                <div className="small">{r.comment}</div>
                {r.reply && <div className="small muted mt" style={{ borderLeft: '3px solid var(--ocean)', paddingLeft: 10 }}>Khách sạn phản hồi: {r.reply}</div>}
                <div className="small muted">{fmtDate(r.date)}</div>
              </div>
            ))}
          </div>
          <form
            className="card"
            style={{ alignSelf: 'start' }}
            onSubmit={(e) => {
              e.preventDefault()
              if (!rv.guestName || !rv.comment) return notify('Vui lòng nhập tên và nội dung', 'error')
              addReview({ ...rv, rating: Number(rv.rating) })
              setRv({ guestName: '', rating: 5, comment: '' })
              notify('Cảm ơn bạn đã gửi đánh giá!')
            }}
          >
            <h3>Gửi đánh giá của bạn</h3>
            <div className="grid">
              <label className="field">Họ tên<input value={rv.guestName} onChange={(e) => setRv({ ...rv, guestName: e.target.value })} /></label>
              <label className="field">Số sao
                <select value={rv.rating} onChange={(e) => setRv({ ...rv, rating: e.target.value })}>
                  {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} sao</option>)}
                </select>
              </label>
              <label className="field">Nhận xét<textarea value={rv.comment} onChange={(e) => setRv({ ...rv, comment: e.target.value })} /></label>
              <button className="btn"><Send size={16} /> Gửi đánh giá</button>
            </div>
          </form>
        </div>
      </section>
      <PublicFooter />
    </>
  )
}

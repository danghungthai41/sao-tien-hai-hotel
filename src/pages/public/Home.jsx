// TUẦN 1 – Website giới thiệu khách sạn (phía khách hàng)
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Waves, Utensils, Bike, Car, Wifi, PartyPopper, Users, BedDouble, Send, MapPin, Search } from 'lucide-react'
import { useHotel } from '../../context/HotelContext'
import { PublicNav, PublicFooter, RoomImage } from '../../components/PublicLayout'
import { HeroScene } from '../../components/Art'
import { Stars } from '../../components/ui'
import { addDays, fmtDate, money, today } from '../../utils/format'

const FEATURES = [
  { icon: Waves, t: 'Ra biển chỉ vài bước chân', d: 'Bãi cát dài, sóng êm, hợp cho trẻ nhỏ tắm biển buổi sáng.' },
  { icon: Utensils, t: 'Hải sản đánh bắt trong ngày', d: 'Nhà hàng nhận chế biến theo yêu cầu, có tiệc BBQ ngoài trời.' },
  { icon: Bike, t: 'Thuê xe đạp, xe máy', d: 'Dạo làng chài, chợ Hải Tiến, đền Trạng Quỳnh ngay trong ngày.' },
  { icon: Car, t: 'Xe đón ga Thanh Hóa', d: 'Đặt trước với lễ tân, xe đón tận ga hoặc trung tâm thành phố.' },
  { icon: Wifi, t: 'Wifi khắp khách sạn', d: 'Miễn phí ở phòng, sảnh và khu nhà hàng.' },
  { icon: PartyPopper, t: 'Nhận khách đoàn', d: 'Có sân cho team building, tiệc tối và phòng karaoke.' },
]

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

  // Thanh đặt phòng dưới đáy màn hình điện thoại chỉ hiện khi đã cuộn qua ô tìm phòng
  const [showCta, setShowCta] = useState(false)
  useEffect(() => {
    const h = () => setShowCta(window.scrollY > 640)
    h()
    window.addEventListener('scroll', h, { passive: true })
    return () => window.removeEventListener('scroll', h)
  }, [])

  const avgRating = (db.reviews.reduce((s, r) => s + r.rating, 0) / (db.reviews.length || 1)).toFixed(1)
  const minPrice = Math.min(...db.roomTypes.map((t) => t.price))
  const seaRooms = db.rooms.filter((r) => /biển/i.test(db.roomTypes.find((t) => t.id === r.typeId)?.view || '')).length

  return (
    <div className="has-mobile-cta">
      <PublicNav />

      <section className="hero">
        <HeroScene />
        <div className="container"><div className="hero-copy">
          <div className="place"><MapPin size={16} /> Biển Hải Tiến, Hoằng Hóa, Thanh Hóa</div>
          <h1 className="serif">Thức dậy cùng bình minh trên biển Hải Tiến</h1>
          <p className="lead">{HOTEL.name} nằm sát bãi tắm. {seaRooms} phòng nhìn thẳng ra biển, đặt online nhận mã xác nhận ngay.</p>
        </div></div>
        <div className="container search-wrap">
          <form className="search-box" onSubmit={search} aria-label="Tìm phòng trống">
            <label className="field">Nhận phòng<input type="date" value={q.ci} min={today()} onChange={(e) => setQ({ ...q, ci: e.target.value, co: e.target.value >= q.co ? addDays(e.target.value, 1) : q.co })} /></label>
            <label className="field">Trả phòng<input type="date" value={q.co} min={addDays(q.ci, 1)} onChange={(e) => setQ({ ...q, co: e.target.value })} /></label>
            <label className="field">Số khách<input type="number" min={1} max={10} value={q.guests} onChange={(e) => setQ({ ...q, guests: e.target.value })} /></label>
            <label className="field">Hạng phòng
              <select value={q.type} onChange={(e) => setQ({ ...q, type: e.target.value })}>
                <option value="">Tất cả hạng phòng</option>
                {db.roomTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </label>
            <button className="btn sun"><Search size={18} /> Tìm phòng trống</button>
          </form>
        </div>
      </section>

      <section className="section" id="phong">
        <div className="container">
          <div className="row between" style={{ alignItems: 'flex-end', marginBottom: 28 }}>
            <div className="section-title" style={{ marginBottom: 0 }}>
              <h2 className="serif">{db.roomTypes.length} hạng phòng, từ phòng đôi đến suite nhìn toàn cảnh biển</h2>
              <p>Số phòng còn trống tính cho đêm nay và cập nhật theo từng lượt đặt.</p>
            </div>
            <Link to="/dat-phong" className="btn ghost">Xem lịch phòng trống</Link>
          </div>
          <div className="grid g3">
            {db.roomTypes.map((t) => {
              const free = freeRooms(today(), addDays(today(), 1), t.id).length
              return (
                <article className="room-card" key={t.id}>
                  <RoomImage type={t} />
                  <div className="body">
                    <div className="row between" style={{ alignItems: 'flex-start' }}>
                      <h3 style={{ margin: 0 }}>{t.name}</h3>
                      <span className={`badge ${free ? 'available' : 'maintenance'}`}>{free ? `Còn ${free}` : 'Hết phòng'}</span>
                    </div>
                    <div className="small muted row" style={{ gap: 6 }}><Users size={14} /> {t.capacity} người <BedDouble size={14} style={{ marginLeft: 6 }} /> {t.beds}</div>
                    <p className="small" style={{ margin: 0 }}>{t.description}</p>
                    <div className="chips">{t.amenities.slice(0, 4).map((a) => <span key={a} className="chip">{a}</span>)}</div>
                    <div className="row between" style={{ marginTop: 'auto', paddingTop: 6 }}>
                      <div><span className="price">{money(t.price)}</span><span className="small muted"> /đêm</span></div>
                      <button className="btn" disabled={!free} onClick={() => nav(`/dat-phong?type=${t.id}`)}>Đặt phòng này</button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="section deep" id="dich-vu">
        <div className="container">
          <div className="section-title">
            <h2 className="serif">Ở gần biển, ăn hải sản tươi, đi chơi không cần lo xe</h2>
            <p>Mọi dịch vụ đều gọi được qua lễ tân và cộng thẳng vào hóa đơn phòng.</p>
          </div>
          <div className="features">
            {FEATURES.map((f) => (
              <div className="feature" key={f.t}>
                <div className="ic"><f.icon size={22} /></div>
                <div><h3>{f.t}</h3><p>{f.d}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container grid split" style={{ gridTemplateColumns: 'minmax(0,5fr) minmax(0,6fr)', gap: 40, alignItems: 'center' }}>
          <div>
            <div className="section-title" style={{ marginBottom: 20 }}>
              <h2 className="serif">Cách Hà Nội khoảng ba tiếng xe, cách TP Thanh Hóa hai mươi phút</h2>
              <p>Khách sạn nằm trong Khu du lịch sinh thái biển Hải Tiến, đi bộ ra bãi tắm, gần chợ hải sản và làng chài.</p>
            </div>
            <dl className="facts">
              <div><dt>{db.rooms.length}</dt><dd>phòng nghỉ, {seaRooms} phòng hướng biển</dd></div>
              <div><dt>{avgRating}/5</dt><dd>điểm trung bình từ {db.reviews.length} đánh giá</dd></div>
              <div><dt>{HOTEL.checkInTime}</dt><dd>giờ nhận phòng, trả phòng trước {HOTEL.checkOutTime}</dd></div>
            </dl>
          </div>
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <iframe title="Bản đồ khách sạn Sao Hải Tiến" className="map-frame" loading="lazy"
              src={`https://maps.google.com/maps?q=${HOTEL.mapLat},${HOTEL.mapLng}&z=15&output=embed`} />
          </div>
        </div>
      </section>

      <section className="section alt" id="danh-gia">
        <div className="container grid split" style={{ gridTemplateColumns: 'minmax(0,7fr) minmax(0,4fr)', gap: 32, alignItems: 'start' }}>
          <div>
            <div className="section-title" style={{ marginBottom: 20 }}>
              <h2 className="serif">Khách lưu trú nói gì</h2>
              <p><Stars n={Math.round(avgRating)} /> {avgRating} trên 5 từ {db.reviews.length} đánh giá</p>
            </div>
            <div className="grid g2">
              {db.reviews.slice(0, 4).map((r) => (
                <figure className="quote" key={r.id} style={{ margin: 0 }}>
                  <Stars n={r.rating} />
                  <blockquote style={{ margin: '8px 0 12px', fontSize: 15 }}>{r.comment}</blockquote>
                  <figcaption className="small"><b>{r.guestName}</b> <span className="muted">{fmtDate(r.date)}</span></figcaption>
                  {r.reply && <p className="small muted" style={{ borderLeft: '3px solid var(--ocean)', paddingLeft: 10, margin: '12px 0 0' }}>Khách sạn trả lời: {r.reply}</p>}
                </figure>
              ))}
            </div>
          </div>
          <form className="card" onSubmit={(e) => {
            e.preventDefault()
            if (!rv.guestName || !rv.comment) return notify('Nhập họ tên và nhận xét để gửi đánh giá', 'error')
            addReview({ ...rv, rating: Number(rv.rating) })
            setRv({ guestName: '', rating: 5, comment: '' })
            notify('Đã gửi đánh giá. Cảm ơn bạn!')
          }}>
            <h3>Bạn đã ở Sao Hải Tiến?</h3>
            <p className="small muted" style={{ marginTop: 0 }}>Đánh giá hiển thị ngay trên trang này.</p>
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

      <div className={`mobile-cta ${showCta ? '' : 'hidden'}`}>
        <div className="t">Giá từ<b>{money(minPrice)}/đêm</b></div>
        <Link to="/dat-phong" className="btn sun">Đặt phòng</Link>
      </div>
    </div>
  )
}

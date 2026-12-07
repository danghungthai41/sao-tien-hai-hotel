// TUẦN 3 – Đặt phòng trực tuyến (phía khách hàng)
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle2, Users } from 'lucide-react'
import { useHotel } from '../../context/HotelContext'
import { PublicNav, PublicFooter, RoomImage } from '../../components/PublicLayout'
import { addDays, fmtDate, money, nights, today } from '../../utils/format'

export default function BookingPage() {
  const { db, hotel: HOTEL, freeRooms, createBooking, notify, quote } = useHotel()
  const [sp] = useSearchParams()
  const [ci, setCi] = useState(sp.get('ci') || today())
  const [co, setCo] = useState(sp.get('co') || addDays(today(), 1))
  const [guests, setGuests] = useState(Number(sp.get('guests')) || 2)
  const [typeId, setTypeId] = useState(sp.get('type') || '')
  const [info, setInfo] = useState({ name: '', phone: '', email: '', note: '' })
  const [done, setDone] = useState(null)
  const [promoInput, setPromoInput] = useState('')
  const [promoCode, setPromoCode] = useState('')

  const valid = co > ci && ci >= today()
  const n = valid ? nights(ci, co) : 0
  const avail = useMemo(
    () => Object.fromEntries(db.roomTypes.map((t) => [t.id, valid ? freeRooms(ci, co, t.id).length : 0])),
    [db, ci, co, valid, freeRooms],
  )
  const type = db.roomTypes.find((t) => t.id === typeId)
  // Báo giá theo từng đêm (giá mùa, cuối tuần) + mã khuyến mãi – Tuần 9
  const q = type && valid ? quote(type.id, ci, co, promoCode) : null
  const applyCode = () => {
    if (!type || !valid) return notify('Chọn ngày và hạng phòng trước', 'error')
    const r = quote(type.id, ci, co, promoInput)
    if (r.promoError) { setPromoCode(''); return notify(r.promoError, 'error') }
    setPromoCode(promoInput.trim().toUpperCase())
    notify(`Đã áp dụng mã, giảm ${money(r.discount)}`)
  }

  const submit = (e) => {
    e.preventDefault()
    if (!type) return notify('Vui lòng chọn loại phòng', 'error')
    if (!/^0\d{9}$/.test(info.phone.replace(/\s/g, ''))) return notify('Số điện thoại không hợp lệ (10 số, bắt đầu bằng 0)', 'error')
    if (!info.name.trim()) return notify('Vui lòng nhập họ tên', 'error')
    const b = createBooking({
      guest: { name: info.name.trim(), phone: info.phone.replace(/\s/g, ''), email: info.email },
      typeId, checkIn: ci, checkOut: co, adults: guests, note: info.note, source: 'website', status: 'pending', promoCode,
    })
    if (!b) return notify('Rất tiếc, loại phòng này vừa hết. Vui lòng chọn loại khác.', 'error')
    setDone({ ...b, total: q.total, discount: q.discount, typeName: type.name, name: info.name })
  }

  if (done) {
    return (
      <>
        <PublicNav />
        <div className="container section" style={{ maxWidth: 640 }}>
          <div className="card" style={{ textAlign: 'center', padding: 36 }}>
            <CheckCircle2 size={56} color="var(--ok)" />
            <h2>Đặt phòng thành công!</h2>
            <p className="muted">Cảm ơn {done.name}. Lễ tân sẽ gọi điện xác nhận trong ít phút.</p>
            <div className="card" style={{ background: 'var(--sky)', boxShadow: 'none', margin: '18px 0' }}>
              <div className="small muted">Mã đặt phòng</div>
              <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 2, color: 'var(--navy)' }}>{done.code}</div>
            </div>
            <table>
              <tbody>
                <tr><td>Loại phòng</td><td className="right bold">{done.typeName}</td></tr>
                <tr><td>Nhận phòng</td><td className="right">{fmtDate(done.checkIn)} – {HOTEL.checkInTime}</td></tr>
                <tr><td>Trả phòng</td><td className="right">{fmtDate(done.checkOut)} – {HOTEL.checkOutTime}</td></tr>
                {done.discount > 0 && <tr><td>Khuyến mãi ({done.promoCode})</td><td className="right">- {money(done.discount)}</td></tr>}
                <tr><td>Tạm tính</td><td className="right price">{money(done.total)}</td></tr>
              </tbody>
            </table>
            <p className="small muted mt">Thanh toán tại khách sạn hoặc chuyển khoản đặt cọc 30% với nội dung <b>{done.code}</b>.</p>
            <div className="row" style={{ justifyContent: 'center' }}>
              <Link to="/tra-cuu" className="btn ghost">Tra cứu đặt phòng</Link>
              <Link to="/" className="btn">Về trang chủ</Link>
            </div>
          </div>
        </div>
        <PublicFooter />
      </>
    )
  }

  return (
    <div className="has-mobile-cta">
      <PublicNav />
      <div className="container section">
        <div className="section-title" style={{ marginBottom: 24 }}>
          <div className="eyebrow">Đặt phòng trực tuyến</div>
          <h2 className="serif">Chọn ngày & hạng phòng</h2>
        </div>
        <div className="card mb grid g4">
          <label className="field">Nhận phòng<input type="date" value={ci} min={today()} onChange={(e) => { setCi(e.target.value); if (e.target.value >= co) setCo(addDays(e.target.value, 1)) }} /></label>
          <label className="field">Trả phòng<input type="date" value={co} min={addDays(ci, 1)} onChange={(e) => setCo(e.target.value)} /></label>
          <label className="field">Số khách<input type="number" min={1} max={10} value={guests} onChange={(e) => setGuests(Number(e.target.value))} /></label>
          <div className="field">Số đêm<div style={{ padding: '9px 0', fontWeight: 700, color: 'var(--ink)' }}>{valid ? `${n} đêm` : 'Ngày không hợp lệ'}</div></div>
        </div>

        <div className="grid split" style={{ gridTemplateColumns: 'minmax(0,2fr) minmax(0,1fr)', gap: 20, alignItems: 'start' }}>
          <div className="grid g2">
            {db.roomTypes.map((t) => {
              const free = avail[t.id]
              const tooSmall = guests > t.capacity
              return (
                <div key={t.id} className="room-card" style={{ outline: typeId === t.id ? '3px solid var(--ocean)' : 'none' }}>
                  <RoomImage type={t} height={120} />
                  <div className="body">
                    <div className="row between"><h3 style={{ margin: 0 }}>{t.name}</h3><span className={`badge ${free ? 'available' : 'maintenance'}`}>{free ? `Còn ${free}` : 'Hết'}</span></div>
                    <div className="small muted row"><Users size={14} /> Tối đa {t.capacity} người · {t.beds}</div>
                    {(() => {
                      const avg = valid ? Math.round(quote(t.id, ci, co).subtotal / n) : t.price
                      return (
                        <div>
                          <span className="price">{money(avg)}</span><span className="small muted"> /đêm{valid && n > 1 ? ' (TB)' : ''}</span>
                          {avg !== t.price && <span className="small muted" style={{ marginLeft: 6, textDecoration: avg > t.price ? 'none' : 'line-through' }}>{avg > t.price ? `giá gốc ${money(t.price)}` : money(t.price)}</span>}
                        </div>
                      )
                    })()}
                    {tooSmall && <div className="small" style={{ color: 'var(--bad)' }}>Vượt sức chứa – nên chọn phòng lớn hơn hoặc đặt thêm phòng</div>}
                    <button className={`btn ${typeId === t.id ? 'ok' : 'ghost'}`} disabled={!free} onClick={() => setTypeId(t.id)}>
                      {typeId === t.id ? 'Đã chọn' : 'Chọn phòng này'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          <form className="card sticky-summary" id="thong-tin" onSubmit={submit} style={{ position: 'sticky', top: 80 }}>
            <h3>Thông tin đặt phòng</h3>
            {type ? (
              <div className="card mb" style={{ background: 'var(--sand)', boxShadow: 'none' }}>
                <b>{type.name}</b>
                <div className="small">{fmtDate(ci)} → {fmtDate(co)} · {n} đêm</div>
                {q && (
                  <table className="small" style={{ margin: '8px 0' }}>
                    <tbody>
                      {q.nightsList.map((x) => (
                        <tr key={x.date}>
                          <td style={{ padding: '3px 0' }}>Đêm {fmtDate(x.date)}{x.rules.length > 0 && <div className="muted">{x.rules.map((r) => `${r.label} ${r.percent > 0 ? '+' : ''}${r.percent}%`).join(', ')}</div>}</td>
                          <td className="right" style={{ padding: '3px 0' }}>{money(x.price)}</td>
                        </tr>
                      ))}
                      {q.discount > 0 && <tr><td style={{ padding: '3px 0' }}>Mã {promoCode}</td><td className="right" style={{ padding: '3px 0', color: 'var(--ok)' }}>- {money(q.discount)}</td></tr>}
                    </tbody>
                  </table>
                )}
                <div className="price">{money(q ? q.total : 0)}</div>
              </div>
            ) : <div className="muted small mb">← Chọn một hạng phòng</div>}
            <div className="grid">
              <label className="field">Họ và tên *<input value={info.name} onChange={(e) => setInfo({ ...info, name: e.target.value })} /></label>
              <label className="field">Số điện thoại *<input value={info.phone} placeholder="09xxxxxxxx" onChange={(e) => setInfo({ ...info, phone: e.target.value })} /></label>
              <label className="field">Email<input type="email" value={info.email} onChange={(e) => setInfo({ ...info, email: e.target.value })} /></label>
              <div className="field">Mã khuyến mãi
                <div className="row" style={{ flexWrap: 'nowrap' }}>
                  <input value={promoInput} placeholder="VD: HAITIEN10" onChange={(e) => setPromoInput(e.target.value)} />
                  <button type="button" className="btn ghost" onClick={applyCode}>Áp dụng</button>
                </div>
                {promoCode && <span style={{ color: 'var(--ok)' }}>Đang áp dụng mã {promoCode} · <a href="#/" onClick={(e) => { e.preventDefault(); setPromoCode(''); setPromoInput('') }}>Bỏ mã</a></span>}
              </div>
              <label className="field">Yêu cầu thêm<textarea value={info.note} placeholder="VD: phòng tầng cao, giường phụ..." onChange={(e) => setInfo({ ...info, note: e.target.value })} /></label>
              <button className="btn sun block" disabled={!valid || !type}>Xác nhận đặt phòng</button>
            </div>
          </form>
        </div>
      </div>
      {type && q && (
        <div className="mobile-cta">
          <div className="t">{type.name} · {n} đêm<b>{money(q.total)}</b></div>
          <a href="#thong-tin" className="btn sun" onClick={(e) => { e.preventDefault(); document.getElementById('thong-tin')?.scrollIntoView({ behavior: 'smooth' }) }}>Điền thông tin</a>
        </div>
      )}
      <PublicFooter />
    </div>
  )
}

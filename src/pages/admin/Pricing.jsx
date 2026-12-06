// TUẦN 9 – Giá theo mùa, phụ thu cuối tuần & mã khuyến mãi
import { useState } from 'react'
import { Plus, Pencil, Trash2, CalendarDays } from 'lucide-react'
import { useHotel } from '../../context/HotelContext'
import { PageHead, Modal, Field, Stat } from '../../components/ui'
import { nightPrice } from '../../utils/pricing'
import { addDays, fmtDate, money, today } from '../../utils/format'

const WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']
const heat = (p) => (p > 30 ? '#fbe4e4' : p > 0 ? '#fdf1de' : p < 0 ? '#e1f4ef' : '#fff')

export default function Pricing() {
  const { db, saveSeason, deleteSeason, savePromo, deletePromo, saveSettings, notify, ask } = useHotel()
  const [tab, setTab] = useState('calendar')
  const [typeId, setTypeId] = useState(db.roomTypes[0]?.id)
  const [start, setStart] = useState(today())
  const [season, setSeason] = useState(null)
  const [promo, setPromo] = useState(null)
  const [weekend, setWeekend] = useState(db.settings?.weekendPercent ?? 15)

  // Lịch 5 tuần bắt đầu từ thứ Hai của tuần chứa ngày start
  const first = addDays(start, -((new Date(start + 'T00:00').getDay() + 6) % 7))
  const days = Array.from({ length: 35 }, (_, i) => nightPrice(db, typeId, addDays(first, i)))
  const type = db.roomTypes.find((t) => t.id === typeId)
  const future = days.filter((d) => d.date >= today())
  const maxP = Math.max(...future.map((d) => d.price))
  const minP = Math.min(...future.map((d) => d.price))

  const submitSeason = () => {
    if (!season.name || !/^\d{2}-\d{2}$/.test(season.from) || !/^\d{2}-\d{2}$/.test(season.to)) return notify('Nhập tên và ngày dạng MM-DD (VD 06-01)', 'error')
    saveSeason({ ...season, percent: Number(season.percent) })
    notify('Đã lưu mùa giá'); setSeason(null)
  }
  const submitPromo = () => {
    const code = (promo.code || '').trim().toUpperCase()
    if (!/^[A-Z0-9]{3,20}$/.test(code)) return notify('Mã gồm 3–20 ký tự chữ/số, không dấu', 'error')
    if (promo.isNew && db.promos.some((p) => p.code === code)) return notify('Mã đã tồn tại', 'error')
    if (!Number(promo.value)) return notify('Nhập giá trị giảm', 'error')
    const { isNew, ...x } = promo
    savePromo({ ...x, code, value: Number(x.value), minNights: Number(x.minNights) || 1, maxDiscount: Number(x.maxDiscount) || 0, limit: Number(x.limit) || 0 }, isNew)
    notify('Đã lưu mã khuyến mãi'); setPromo(null)
  }

  return (
    <>
      <PageHead week={9} title="Giá theo mùa & khuyến mãi" desc="Tối ưu doanh thu: tăng giá mùa cao điểm, kích cầu mùa thấp điểm" />
      <div className="week-note">Tuần 9: giá phòng tự thay đổi theo mùa (hè, lễ, Tết, thấp điểm) và cuối tuần; khách nhập mã khuyến mãi khi đặt online. Lễ tân không phải tra bảng giá giấy.</div>

      <div className="tabs">
        <button className={tab === 'calendar' ? 'active' : ''} onClick={() => setTab('calendar')}>Lịch giá</button>
        <button className={tab === 'season' ? 'active' : ''} onClick={() => setTab('season')}>Mùa & phụ thu ({db.seasons.length})</button>
        <button className={tab === 'promo' ? 'active' : ''} onClick={() => setTab('promo')}>Mã khuyến mãi ({db.promos.length})</button>
      </div>

      {tab === 'calendar' && (
        <>
          <div className="card mb row" style={{ alignItems: 'end' }}>
            <Field label="Hạng phòng">
              <select value={typeId} onChange={(e) => setTypeId(e.target.value)}>{db.roomTypes.map((t) => <option key={t.id} value={t.id}>{t.name} – gốc {money(t.price)}</option>)}</select>
            </Field>
            <Field label="Xem từ ngày"><input type="date" value={start} onChange={(e) => setStart(e.target.value || today())} /></Field>
            <button className="btn ghost" onClick={() => setStart(addDays(start, -35))}>← 5 tuần trước</button>
            <button className="btn ghost" onClick={() => setStart(addDays(start, 35))}>5 tuần sau →</button>
            <div className="legend" style={{ marginLeft: 'auto' }}>
              <span style={{ '--c': '#fbe4e4' }}>Tăng &gt;30%</span><span style={{ '--c': '#fdf1de' }}>Tăng</span><span style={{ '--c': '#e1f4ef' }}>Giảm</span>
            </div>
          </div>
          <div className="grid g3 mb">
            <Stat icon={CalendarDays} label="Giá gốc / đêm" value={money(type?.price)} />
            <Stat icon={CalendarDays} label="Cao nhất trong lịch" value={money(maxP)} color="#e76f51" />
            <Stat icon={CalendarDays} label="Thấp nhất trong lịch" value={money(minP)} color="#2a9d8f" />
          </div>
          <div className="card">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0,1fr))', gap: 6 }}>
              {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => <div key={d} className="small bold muted" style={{ textAlign: 'center' }}>{d}</div>)}
              {days.map((d) => (
                <div key={d.date} title={d.rules.map((r) => `${r.label} ${r.percent}%`).join(', ')}
                  style={{ background: heat(d.percent), border: '1px solid var(--line)', borderRadius: 10, padding: '8px 8px', minHeight: 74, opacity: d.date < today() ? 0.4 : 1, outline: d.date === today() ? '2px solid var(--ocean)' : 'none' }}>
                  <div className="small muted">{WD[new Date(d.date + 'T00:00').getDay()]} {d.date.slice(8)}/{d.date.slice(5, 7)}</div>
                  <div className="bold" style={{ fontSize: 14 }}>{money(d.price).replace(' ₫', '')}</div>
                  <div style={{ fontSize: 11, color: 'var(--muted)', lineHeight: 1.3 }}>{d.rules.map((r) => `${r.label} ${r.percent > 0 ? '+' : ''}${r.percent}%`).join(' · ')}</div>
                </div>
              ))}
            </div>
            <p className="small muted mt">Giá một đêm = giá gốc × (1 + % mùa + % cuối tuần), làm tròn đến nghìn đồng. Đêm cuối tuần là đêm thứ Sáu và thứ Bảy.</p>
          </div>
        </>
      )}

      {tab === 'season' && (
        <>
          <div className="card mb row" style={{ alignItems: 'end' }}>
            <Field label="Phụ thu đêm cuối tuần (thứ Sáu, thứ Bảy) %"><input type="number" value={weekend} onChange={(e) => setWeekend(e.target.value)} style={{ width: 140 }} /></Field>
            <button className="btn" onClick={() => { saveSettings({ weekendPercent: Number(weekend) || 0 }); notify('Đã lưu phụ thu cuối tuần') }}>Lưu</button>
            <button className="btn" style={{ marginLeft: 'auto' }} onClick={() => setSeason({ id: '', name: '', from: '', to: '', percent: 10, active: true })}><Plus size={16} /> Thêm mùa giá</button>
          </div>
          <div className="card table-wrap">
            <table>
              <thead><tr><th>Tên mùa</th><th>Từ (ngày-tháng)</th><th>Đến</th><th>Điều chỉnh</th><th>Ví dụ Superior Sea View</th><th>Áp dụng</th><th></th></tr></thead>
              <tbody>
                {db.seasons.map((s) => {
                  const sup = db.roomTypes.find((t) => t.id === 'SUP') || db.roomTypes[0]
                  return (
                    <tr key={s.id}>
                      <td className="bold">{s.name}</td>
                      <td>{s.from.split('-').reverse().join('/')}</td><td>{s.to.split('-').reverse().join('/')}</td>
                      <td><span className={`badge ${s.percent > 0 ? 'pending' : 'ok'}`}>{s.percent > 0 ? '+' : ''}{s.percent}%</span></td>
                      <td className="small">{money(sup.price)} → <b>{money(Math.round((sup.price * (1 + s.percent / 100)) / 1000) * 1000)}</b></td>
                      <td><input type="checkbox" style={{ width: 'auto' }} checked={s.active} onChange={(e) => saveSeason({ ...s, active: e.target.checked })} /></td>
                      <td className="right">
                        <button className="btn ghost sm" onClick={() => setSeason({ ...s })}><Pencil size={14} /></button>{' '}
                        <button className="btn ghost sm" onClick={() => ask(`Xóa mùa giá “${s.name}”?`, { danger: true, okText: 'Xóa' }).then((ok) => ok && deleteSeason(s.id))}><Trash2 size={14} /></button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <p className="small muted mt">Nếu nhiều mùa trùng ngày, hệ thống lấy mùa đứng trước trong danh sách. Mùa có thể vắt qua năm mới (VD 30/12 → 02/01).</p>
          </div>
        </>
      )}

      {tab === 'promo' && (
        <>
          <button className="btn mb" onClick={() => setPromo({ code: '', name: '', type: 'percent', value: 10, minNights: 1, maxDiscount: 0, from: '', to: '', limit: 0, active: true, isNew: true })}><Plus size={16} /> Tạo mã khuyến mãi</button>
          <div className="card table-wrap">
            <table>
              <thead><tr><th>Mã</th><th>Mô tả</th><th>Mức giảm</th><th>Điều kiện</th><th>Hiệu lực</th><th>Đã dùng</th><th>Bật</th><th></th></tr></thead>
              <tbody>
                {db.promos.map((p) => (
                  <tr key={p.code}>
                    <td><span className="badge week">{p.code}</span></td>
                    <td>{p.name}</td>
                    <td className="bold">{p.type === 'percent' ? `${p.value}%` : money(p.value)}{p.maxDiscount ? <div className="small muted">tối đa {money(p.maxDiscount)}</div> : null}</td>
                    <td className="small">Từ {p.minNights || 1} đêm</td>
                    <td className="small">{p.from || p.to ? `${p.from ? fmtDate(p.from) : '…'} → ${p.to ? fmtDate(p.to) : '…'}` : 'Không giới hạn'}</td>
                    <td className="small" style={{ minWidth: 110 }}>
                      {p.used || 0}{p.limit ? ` / ${p.limit}` : ''}
                      {p.limit ? <div style={{ height: 6, background: '#eef2f5', borderRadius: 3, marginTop: 4 }}><div style={{ width: `${Math.min(100, ((p.used || 0) / p.limit) * 100)}%`, height: '100%', background: 'var(--ocean)', borderRadius: 3 }} /></div> : null}
                    </td>
                    <td><input type="checkbox" style={{ width: 'auto' }} checked={p.active} onChange={(e) => savePromo({ ...p, active: e.target.checked }, false)} /></td>
                    <td className="right" style={{ whiteSpace: 'nowrap' }}>
                      <button className="btn ghost sm" onClick={() => setPromo({ ...p })}><Pencil size={14} /></button>{' '}
                      <button className="btn ghost sm" onClick={() => ask(`Xóa mã ${p.code}?`, { danger: true, okText: 'Xóa' }).then((ok) => ok && deletePromo(p.code))}><Trash2 size={14} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="card mt">
            <h3>Hiệu quả khuyến mãi</h3>
            <table>
              <thead><tr><th>Mã</th><th className="right">Số đặt phòng (trong hệ thống)</th><th className="right">Tổng tiền đã giảm</th></tr></thead>
              <tbody>
                {db.promos.map((p) => {
                  const bs = db.bookings.filter((b) => b.promoCode === p.code && b.status !== 'cancelled')
                  return <tr key={p.code}><td>{p.code}</td><td className="right">{bs.length}</td><td className="right">{money(bs.reduce((s, b) => s + (b.promoDiscount || 0), 0))}</td></tr>
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {season && (
        <Modal title={season.id ? 'Sửa mùa giá' : 'Thêm mùa giá'} onClose={() => setSeason(null)}
          footer={<><button className="btn ghost" onClick={() => setSeason(null)}>Hủy</button><button className="btn" onClick={submitSeason}>Lưu</button></>}>
          <div className="grid g2">
            <Field label="Tên mùa"><input value={season.name} onChange={(e) => setSeason({ ...season, name: e.target.value })} placeholder="VD: Hè cao điểm" /></Field>
            <Field label="Điều chỉnh giá (%) – số âm là giảm"><input type="number" value={season.percent} onChange={(e) => setSeason({ ...season, percent: e.target.value })} /></Field>
            <Field label="Từ ngày (MM-DD)"><input value={season.from} placeholder="06-01" onChange={(e) => setSeason({ ...season, from: e.target.value })} /></Field>
            <Field label="Đến ngày (MM-DD)"><input value={season.to} placeholder="08-20" onChange={(e) => setSeason({ ...season, to: e.target.value })} /></Field>
          </div>
        </Modal>
      )}

      {promo && (
        <Modal title={promo.isNew ? 'Tạo mã khuyến mãi' : `Sửa mã ${promo.code}`} onClose={() => setPromo(null)}
          footer={<><button className="btn ghost" onClick={() => setPromo(null)}>Hủy</button><button className="btn" onClick={submitPromo}>Lưu</button></>}>
          <div className="grid g2">
            <Field label="Mã (chữ/số, không dấu)"><input value={promo.code} disabled={!promo.isNew} onChange={(e) => setPromo({ ...promo, code: e.target.value.toUpperCase() })} /></Field>
            <Field label="Mô tả"><input value={promo.name} onChange={(e) => setPromo({ ...promo, name: e.target.value })} /></Field>
            <Field label="Kiểu giảm">
              <select value={promo.type} onChange={(e) => setPromo({ ...promo, type: e.target.value })}><option value="percent">Theo %</option><option value="amount">Số tiền cố định</option></select>
            </Field>
            <Field label={promo.type === 'percent' ? 'Giảm (%)' : 'Giảm (VNĐ)'}><input type="number" value={promo.value} onChange={(e) => setPromo({ ...promo, value: e.target.value })} /></Field>
            <Field label="Số đêm tối thiểu"><input type="number" min={1} value={promo.minNights} onChange={(e) => setPromo({ ...promo, minNights: e.target.value })} /></Field>
            <Field label="Giảm tối đa (VNĐ, 0 = không giới hạn)"><input type="number" value={promo.maxDiscount} onChange={(e) => setPromo({ ...promo, maxDiscount: e.target.value })} /></Field>
            <Field label="Áp dụng từ ngày"><input type="date" value={promo.from} onChange={(e) => setPromo({ ...promo, from: e.target.value })} /></Field>
            <Field label="Đến ngày"><input type="date" value={promo.to} onChange={(e) => setPromo({ ...promo, to: e.target.value })} /></Field>
            <Field label="Giới hạn lượt dùng (0 = không giới hạn)"><input type="number" value={promo.limit} onChange={(e) => setPromo({ ...promo, limit: e.target.value })} /></Field>
          </div>
        </Modal>
      )}
    </>
  )
}

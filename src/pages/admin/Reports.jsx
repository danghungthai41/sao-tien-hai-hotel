// TUẦN 8 – Báo cáo thống kê & quản lý đánh giá
import { useMemo, useState } from 'react'
import { Wallet, BedDouble, TrendingUp, Star, Download } from 'lucide-react'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend, LineChart, Line, PieChart, Pie, Cell,
} from 'recharts'
import { useHotel } from '../../context/HotelContext'
import { PageHead, Stat, Stars, SOURCE } from '../../components/ui'
import { addDays, downloadCSV, fmtDate, money, shortMoney, today } from '../../utils/format'

const PIE = ['#087e8b', '#f4a259', '#3c7dd9', '#e76f51', '#8a67d1', '#2a9d8f']

export default function Reports() {
  const { db, roomType, service, replyReview, notify } = useHotel()
  const [tab, setTab] = useState('revenue')
  const [days, setDays] = useState(30)
  const [replies, setReplies] = useState({})
  const T = today()
  const from = addDays(T, -days + 1)

  const data = useMemo(() => {
    const inv = db.invoices.filter((i) => i.paidAt.slice(0, 10) >= from && i.paidAt.slice(0, 10) <= T)
    const byDay = Array.from({ length: days }, (_, k) => {
      const d = addDays(from, k)
      const list = inv.filter((i) => i.paidAt.slice(0, 10) === d)
      const occ = db.bookings.filter((b) => ['checked_in', 'checked_out'].includes(b.status) && b.checkIn <= d && d < b.checkOut).length
      return {
        d: `${d.slice(8)}/${d.slice(5, 7)}`,
        'Tiền phòng': list.reduce((s, i) => s + i.roomCharge - (i.discount || 0), 0),
        'Dịch vụ': list.reduce((s, i) => s + i.serviceCharge, 0),
        'Công suất (%)': Math.round((occ / db.rooms.length) * 100),
      }
    })
    const bookingOf = (id) => db.bookings.find((b) => b.id === id)
    const byType = db.roomTypes.map((t) => ({
      name: t.name, value: inv.filter((i) => bookingOf(i.bookingId)?.typeId === t.id).reduce((s, i) => s + i.roomCharge, 0),
    }))
    const bks = db.bookings.filter((b) => b.createdAt.slice(0, 10) >= from || b.checkIn >= from)
    const bySource = Object.entries(SOURCE).map(([k, v]) => ({ name: v, value: bks.filter((b) => b.source === k).length }))
    const svMap = {}
    db.serviceOrders.filter((o) => o.createdAt.slice(0, 10) >= from).forEach((o) => { svMap[o.serviceId] = (svMap[o.serviceId] || 0) + o.qty * o.price })
    const topSv = Object.entries(svMap).map(([id, v]) => ({ name: service(id)?.name || id, value: v })).sort((a, b) => b.value - a.value).slice(0, 6)
    const total = inv.reduce((s, i) => s + i.total, 0)
    const roomRev = inv.reduce((s, i) => s + i.roomCharge, 0)
    const soldNights = inv.reduce((s, i) => { const b = bookingOf(i.bookingId); return s + (b ? Math.max(1, (new Date(b.checkOut) - new Date(b.checkIn)) / 864e5) : 0) }, 0)
    const avgOcc = Math.round(byDay.reduce((s, x) => s + x['Công suất (%)'], 0) / days)
    return {
      inv, byDay, byType, bySource, topSv, total, roomRev, avgOcc,
      adr: soldNights ? roomRev / soldNights : 0,
      revpar: roomRev / (db.rooms.length * days),
      cancelled: bks.filter((b) => b.status === 'cancelled').length, bookingsCount: bks.length,
    }
  }, [db, days, from, T, service])

  const avgRating = (db.reviews.reduce((s, r) => s + r.rating, 0) / (db.reviews.length || 1)).toFixed(1)

  const exportReport = () => downloadCSV(`bao-cao-doanh-thu-${from}-${T}.csv`, [
    ['Ngày', 'Tiền phòng', 'Dịch vụ', 'Tổng', 'Công suất (%)'],
    ...data.byDay.map((x) => [x.d, x['Tiền phòng'], x['Dịch vụ'], x['Tiền phòng'] + x['Dịch vụ'], x['Công suất (%)']]),
    [], ['Tổng doanh thu', data.total], ['Công suất TB (%)', data.avgOcc], ['ADR', Math.round(data.adr)], ['RevPAR', Math.round(data.revpar)],
  ])

  return (
    <>
      <PageHead week={8} title="Báo cáo & đánh giá" desc={`Số liệu từ ${fmtDate(from)} đến ${fmtDate(T)}`}>
        <select style={{ width: 'auto' }} value={days} onChange={(e) => setDays(Number(e.target.value))}>
          <option value={7}>7 ngày</option><option value={30}>30 ngày</option><option value={60}>60 ngày</option>
        </select>
        <button className="btn ghost" onClick={exportReport}><Download size={16} /> Xuất báo cáo</button>
      </PageHead>
      <div className="week-note">Tuần 8: ban quản lý xem doanh thu, công suất phòng, ADR/RevPAR, nguồn khách và mức độ hài lòng ngay trên hệ thống thay vì tổng hợp sổ sách cuối tháng.</div>

      <div className="tabs">
        <button className={tab === 'revenue' ? 'active' : ''} onClick={() => setTab('revenue')}>Doanh thu & công suất</button>
        <button className={tab === 'mix' ? 'active' : ''} onClick={() => setTab('mix')}>Cơ cấu khách & dịch vụ</button>
        <button className={tab === 'reviews' ? 'active' : ''} onClick={() => setTab('reviews')}>Đánh giá khách ({db.reviews.length})</button>
      </div>

      {tab !== 'reviews' && (
        <div className="grid g4 mb">
          <Stat icon={Wallet} label="Tổng doanh thu" value={shortMoney(data.total)} color="#2a9d8f" />
          <Stat icon={BedDouble} label="Công suất phòng TB" value={data.avgOcc + '%'} />
          <Stat icon={TrendingUp} label="ADR (giá phòng TB/đêm)" value={shortMoney(data.adr)} color="#e9a03b" />
          <Stat icon={TrendingUp} label="RevPAR (DT/phòng sẵn có)" value={shortMoney(data.revpar)} color="#3c7dd9" />
        </div>
      )}

      {tab === 'revenue' && (
        <div className="grid">
          <div className="card">
            <h3>Doanh thu theo ngày</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.byDay}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="d" fontSize={11} /><YAxis tickFormatter={shortMoney} fontSize={11} />
                <Tooltip formatter={(v) => money(v)} /><Legend />
                <Bar dataKey="Tiền phòng" stackId="a" fill="#087e8b" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Dịch vụ" stackId="a" fill="#f4a259" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="card">
            <h3>Công suất phòng theo ngày (%)</h3>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={data.byDay}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="d" fontSize={11} /><YAxis domain={[0, 100]} fontSize={11} />
                <Tooltip /><Line type="monotone" dataKey="Công suất (%)" stroke="#3c7dd9" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {tab === 'mix' && (
        <div className="grid g2">
          <div className="card">
            <h3>Doanh thu phòng theo hạng phòng</h3>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={data.byType} dataKey="value" nameKey="name" innerRadius={55} outerRadius={100} paddingAngle={2}>
                  {data.byType.map((_, i) => <Cell key={i} fill={PIE[i % PIE.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => money(v)} /><Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="card">
            <h3>Nguồn đặt phòng</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data.bySource} layout="vertical" margin={{ left: 40 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" fontSize={11} /><YAxis type="category" dataKey="name" fontSize={12} width={130} />
                <Tooltip /><Bar dataKey="value" name="Số đặt phòng" fill="#087e8b" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <div className="small muted">Tỷ lệ hủy: {data.bookingsCount ? Math.round((data.cancelled / data.bookingsCount) * 100) : 0}% ({data.cancelled}/{data.bookingsCount})</div>
          </div>
          <div className="card">
            <h3>Top dịch vụ theo doanh thu</h3>
            <table>
              <tbody>
                {data.topSv.map((s, i) => <tr key={s.name}><td>{i + 1}. {s.name}</td><td className="right bold">{money(s.value)}</td></tr>)}
              </tbody>
            </table>
          </div>
          <div className="card">
            <h3>Hiệu quả từng hạng phòng</h3>
            <table>
              <thead><tr><th>Hạng</th><th className="right">Số phòng</th><th className="right">Doanh thu</th></tr></thead>
              <tbody>
                {data.byType.map((t, i) => <tr key={t.name}><td>{t.name}</td><td className="right">{db.rooms.filter((r) => roomType(r.typeId)?.name === t.name).length}</td><td className="right" style={{ color: PIE[i] }}>{money(t.value)}</td></tr>)}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'reviews' && (
        <>
          <div className="grid g3 mb">
            <Stat icon={Star} label="Điểm trung bình" value={avgRating + ' / 5'} color="#f4b400" />
            <Stat icon={Star} label="Số đánh giá" value={db.reviews.length} />
            <Stat icon={Star} label="Chưa phản hồi" value={db.reviews.filter((r) => !r.reply).length} color="#e76f51" />
          </div>
          {db.reviews.map((r) => (
            <div className="card mb" key={r.id}>
              <div className="row between"><b>{r.guestName}</b><span><Stars n={r.rating} /> <span className="small muted">{fmtDate(r.date)}</span></span></div>
              <p style={{ margin: '6px 0' }}>{r.comment}</p>
              {r.reply ? (
                <div className="small" style={{ borderLeft: '3px solid var(--ocean)', paddingLeft: 10 }}>Phản hồi: {r.reply}</div>
              ) : (
                <div className="row">
                  <input placeholder="Viết phản hồi cho khách..." value={replies[r.id] || ''} onChange={(e) => setReplies({ ...replies, [r.id]: e.target.value })} style={{ flex: 1 }} />
                  <button className="btn sm" onClick={() => { if (!replies[r.id]) return; replyReview(r.id, replies[r.id]); notify('Đã phản hồi') }}>Gửi</button>
                </div>
              )}
            </div>
          ))}
        </>
      )}
    </>
  )
}

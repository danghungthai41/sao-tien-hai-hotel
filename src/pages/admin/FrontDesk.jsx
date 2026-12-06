// TUẦN 4 – Lễ tân: Check-in / Check-out & Hồ sơ khách hàng
import { useState } from 'react'
import { LogIn, LogOut, Repeat, UserPlus, Download, Search, Pencil } from 'lucide-react'
import { useHotel } from '../../context/HotelContext'
import { PageHead, Badge, Modal, Field, BOOKING_STATUS } from '../../components/ui'
import InvoiceModal from '../../components/Invoice'
import { addDays, downloadCSV, fmtDate, money, nights, today } from '../../utils/format'

export default function FrontDesk() {
  const h = useHotel()
  const { db, ask, guest, roomType, bill, freeRooms, checkIn, checkOut, changeRoom, createBooking, saveGuest, notify, service } = h
  const T = today()
  const [tab, setTab] = useState('arrivals')
  const [ci, setCi] = useState(null) // booking đang check-in
  const [ciGuest, setCiGuest] = useState(null)
  const [co, setCo] = useState(null) // booking đang check-out
  const [coForm, setCoForm] = useState({ discount: 0, method: 'Tiền mặt' })
  const [invoice, setInvoice] = useState(null)
  const [move, setMove] = useState(null)
  const [walk, setWalk] = useState({ name: '', phone: '', idNumber: '', nationality: 'Việt Nam', address: '', roomId: '', nights: 1, adults: 2, deposit: 0 })
  const [gq, setGq] = useState('')
  const [editGuest, setEditGuest] = useState(null)

  const arrivals = db.bookings.filter((b) => ['confirmed', 'pending'].includes(b.status) && b.checkIn <= T).sort((a, b) => a.roomId.localeCompare(b.roomId))
  const inHouse = db.bookings.filter((b) => b.status === 'checked_in').sort((a, b) => a.roomId.localeCompare(b.roomId))
  const walkFree = freeRooms(T, addDays(T, Number(walk.nights) || 1)).filter((r) => r.status === 'available')

  const openCheckIn = (b) => { setCi(b); setCiGuest({ ...guest(b.guestId) }) }
  const doCheckIn = async () => {
    if (!ciGuest.idNumber) return notify('Bắt buộc nhập số CCCD/Hộ chiếu để khai báo lưu trú', 'error')
    const room = db.rooms.find((r) => r.id === ci.roomId)
    if (['cleaning', 'maintenance'].includes(room.status) && !(await ask(`Phòng ${room.id} đang ${room.status === 'cleaning' ? 'dọn' : 'bảo trì'}. Vẫn nhận phòng?`))) return
    checkIn(ci.id, { name: ciGuest.name, idNumber: ciGuest.idNumber, nationality: ciGuest.nationality, address: ciGuest.address })
    notify(`Đã check-in phòng ${ci.roomId}`)
    setCi(null)
  }

  const doCheckOut = () => {
    const inv = checkOut(co.id, coForm)
    notify(`Đã check-out phòng ${co.roomId}`)
    setCo(null)
    setCoForm({ discount: 0, method: 'Tiền mặt' })
    setInvoice(inv)
  }

  const doWalkIn = () => {
    if (!walk.name || !walk.phone || !walk.idNumber) return notify('Nhập họ tên, SĐT và CCCD', 'error')
    if (!walk.roomId) return notify('Chọn phòng', 'error')
    const b = createBooking({
      guest: { name: walk.name, phone: walk.phone.replace(/\s/g, ''), idNumber: walk.idNumber, nationality: walk.nationality, address: walk.address },
      roomId: walk.roomId, checkIn: T, checkOut: addDays(T, Number(walk.nights) || 1), adults: walk.adults,
      source: 'walk-in', status: 'checked_in', deposit: walk.deposit,
    })
    if (!b) return notify('Phòng không còn trống', 'error')
    notify(`Đã nhận khách vãng lai vào phòng ${b.roomId}`)
    setWalk({ name: '', phone: '', idNumber: '', nationality: 'Việt Nam', address: '', roomId: '', nights: 1, adults: 2, deposit: 0 })
    setTab('inhouse')
  }

  const exportResidents = () => {
    downloadCSV(`khai-bao-luu-tru-${T}.csv`, [
      ['STT', 'Họ tên', 'CCCD/Hộ chiếu', 'Quốc tịch', 'Địa chỉ', 'SĐT', 'Phòng', 'Ngày đến', 'Ngày đi dự kiến'],
      ...inHouse.map((b, i) => { const g = guest(b.guestId); return [i + 1, g?.name, g?.idNumber, g?.nationality, g?.address, g?.phone, b.roomId, fmtDate(b.checkIn), fmtDate(b.checkOut)] }),
    ])
  }

  const coBill = co && (() => {
    const outDate = T > co.checkIn ? T : addDays(co.checkIn, 1)
    return { ...bill({ ...co, checkOut: outDate }), outDate }
  })()

  const guests = db.guests.filter((g) => !gq || [g.name, g.phone, g.idNumber].join(' ').toLowerCase().includes(gq.toLowerCase())).slice(-80).reverse()

  return (
    <>
      <PageHead week={4} title="Lễ tân & khách hàng" desc="Làm thủ tục nhận/trả phòng và quản lý hồ sơ khách">
        <button className="btn ghost" onClick={exportResidents}><Download size={16} /> Xuất khai báo lưu trú</button>
      </PageHead>
      <div className="week-note">Tuần 4: check-in nhập CCCD một lần, hệ thống lưu hồ sơ khách và xuất danh sách khai báo lưu trú; check-out tự tính tiền theo số đêm thực tế.</div>

      <div className="tabs">
        <button className={tab === 'arrivals' ? 'active' : ''} onClick={() => setTab('arrivals')}>Khách đến ({arrivals.length})</button>
        <button className={tab === 'inhouse' ? 'active' : ''} onClick={() => setTab('inhouse')}>Đang lưu trú ({inHouse.length})</button>
        <button className={tab === 'walkin' ? 'active' : ''} onClick={() => setTab('walkin')}>Khách vãng lai</button>
        <button className={tab === 'guests' ? 'active' : ''} onClick={() => setTab('guests')}>Hồ sơ khách hàng ({db.guests.length})</button>
      </div>

      {tab === 'arrivals' && (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Phòng</th><th>Khách</th><th>Mã</th><th>Nhận – Trả</th><th>Cọc</th><th>Trạng thái</th><th></th></tr></thead>
            <tbody>
              {arrivals.map((b) => (
                <tr key={b.id}>
                  <td className="bold">{b.roomId}<div className="small muted">{roomType(b.typeId)?.name}</div></td>
                  <td>{guest(b.guestId)?.name}<div className="small muted">{guest(b.guestId)?.phone}</div></td>
                  <td>{b.code}</td>
                  <td className="small">{fmtDate(b.checkIn)} → {fmtDate(b.checkOut)}{b.checkIn < T && <div style={{ color: 'var(--bad)' }}>Trễ hạn nhận phòng</div>}</td>
                  <td className="small">{money(b.deposit)}</td>
                  <td><Badge status={b.status} map={BOOKING_STATUS} /></td>
                  <td className="right"><button className="btn sm" onClick={() => openCheckIn(b)}><LogIn size={14} /> Check-in</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!arrivals.length && <div className="empty">Không còn khách cần nhận phòng hôm nay.</div>}
        </div>
      )}

      {tab === 'inhouse' && (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Phòng</th><th>Khách</th><th>Nhận – Trả</th><th>Dịch vụ</th><th>Tạm tính</th><th></th></tr></thead>
            <tbody>
              {inHouse.map((b) => {
                const bb = bill(b)
                return (
                  <tr key={b.id}>
                    <td className="bold">{b.roomId}<div className="small muted">{roomType(b.typeId)?.name}</div></td>
                    <td>{guest(b.guestId)?.name}<div className="small muted">{b.adults} NL{b.children ? `, ${b.children} TE` : ''}</div></td>
                    <td className="small">{fmtDate(b.checkIn)} → {fmtDate(b.checkOut)}{b.checkOut <= T && <div><span className="badge pending">Đến hạn trả</span></div>}</td>
                    <td className="small">{money(bb.serviceCharge)}</td>
                    <td className="bold">{money(bb.total)}</td>
                    <td className="right" style={{ whiteSpace: 'nowrap' }}>
                      <button className="btn ghost sm" onClick={() => setMove({ booking: b, roomId: '' })}><Repeat size={14} /> Đổi phòng</button>{' '}
                      <button className="btn sun sm" onClick={() => setCo(b)}><LogOut size={14} /> Check-out</button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {!inHouse.length && <div className="empty">Chưa có khách lưu trú.</div>}
        </div>
      )}

      {tab === 'walkin' && (
        <div className="card">
          <h3><UserPlus size={18} /> Nhận khách vãng lai (không đặt trước)</h3>
          <div className="grid g3">
            <Field label="Họ tên *"><input value={walk.name} onChange={(e) => setWalk({ ...walk, name: e.target.value })} /></Field>
            <Field label="Số điện thoại *"><input value={walk.phone} onChange={(e) => setWalk({ ...walk, phone: e.target.value })} /></Field>
            <Field label="CCCD / Hộ chiếu *"><input value={walk.idNumber} onChange={(e) => setWalk({ ...walk, idNumber: e.target.value })} /></Field>
            <Field label="Quốc tịch"><input value={walk.nationality} onChange={(e) => setWalk({ ...walk, nationality: e.target.value })} /></Field>
            <Field label="Địa chỉ"><input value={walk.address} onChange={(e) => setWalk({ ...walk, address: e.target.value })} /></Field>
            <Field label="Số đêm"><input type="number" min={1} value={walk.nights} onChange={(e) => setWalk({ ...walk, nights: e.target.value, roomId: '' })} /></Field>
            <Field label={`Phòng sẵn sàng (${walkFree.length})`}>
              <select value={walk.roomId} onChange={(e) => setWalk({ ...walk, roomId: e.target.value })}>
                <option value="">-- Chọn phòng --</option>
                {walkFree.map((r) => <option key={r.id} value={r.id}>{r.id} – {roomType(r.typeId)?.name} – {money(roomType(r.typeId)?.price)}</option>)}
              </select>
            </Field>
            <Field label="Số người lớn"><input type="number" min={1} value={walk.adults} onChange={(e) => setWalk({ ...walk, adults: e.target.value })} /></Field>
            <Field label="Tiền cọc"><input type="number" value={walk.deposit} onChange={(e) => setWalk({ ...walk, deposit: e.target.value })} /></Field>
          </div>
          <button className="btn mt" onClick={doWalkIn}><LogIn size={16} /> Nhận phòng ngay</button>
        </div>
      )}

      {tab === 'guests' && (
        <div className="card">
          <div className="row mb"><Search size={16} className="muted" /><input placeholder="Tìm tên, SĐT, CCCD..." value={gq} onChange={(e) => setGq(e.target.value)} style={{ maxWidth: 360 }} /></div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Mã KH</th><th>Họ tên</th><th>SĐT</th><th>CCCD</th><th>Địa chỉ</th><th>Số lần ở</th><th>Tổng chi tiêu</th><th></th></tr></thead>
              <tbody>
                {guests.map((g) => {
                  const bs = db.bookings.filter((b) => b.guestId === g.id && b.status !== 'cancelled')
                  const spent = db.invoices.filter((i) => bs.some((b) => b.id === i.bookingId)).reduce((s, i) => s + i.total, 0)
                  return (
                    <tr key={g.id}>
                      <td>{g.id}</td><td className="bold">{g.name}</td><td>{g.phone}</td><td className="small">{g.idNumber}</td>
                      <td className="small">{g.address}</td><td>{bs.length}{bs.length >= 2 && <span className="badge ok" style={{ marginLeft: 6 }}>Thân thiết</span>}</td>
                      <td>{money(spent)}</td>
                      <td><button className="btn ghost sm" onClick={() => setEditGuest({ ...g })}><Pencil size={14} /></button></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="small muted mt">Hiển thị tối đa 80 khách gần nhất – dùng ô tìm kiếm để lọc.</div>
        </div>
      )}

      {ci && ciGuest && (
        <Modal title={`Check-in phòng ${ci.roomId} – ${ci.code}`} onClose={() => setCi(null)}
          footer={<><button className="btn ghost" onClick={() => setCi(null)}>Hủy</button><button className="btn" onClick={doCheckIn}><LogIn size={16} /> Xác nhận nhận phòng</button></>}>
          <div className="week-note">{roomType(ci.typeId)?.name} · {fmtDate(ci.checkIn)} → {fmtDate(ci.checkOut)} ({nights(ci.checkIn, ci.checkOut)} đêm){ci.note ? ` · Ghi chú: ${ci.note}` : ''}</div>
          <div className="grid g2">
            <Field label="Họ tên"><input value={ciGuest.name} onChange={(e) => setCiGuest({ ...ciGuest, name: e.target.value })} /></Field>
            <Field label="CCCD / Hộ chiếu *"><input value={ciGuest.idNumber || ''} onChange={(e) => setCiGuest({ ...ciGuest, idNumber: e.target.value })} /></Field>
            <Field label="Quốc tịch"><input value={ciGuest.nationality || ''} onChange={(e) => setCiGuest({ ...ciGuest, nationality: e.target.value })} /></Field>
            <Field label="Địa chỉ thường trú"><input value={ciGuest.address || ''} onChange={(e) => setCiGuest({ ...ciGuest, address: e.target.value })} /></Field>
          </div>
        </Modal>
      )}

      {co && coBill && (
        <Modal title={`Check-out phòng ${co.roomId}`} onClose={() => setCo(null)}
          footer={<><button className="btn ghost" onClick={() => setCo(null)}>Hủy</button><button className="btn sun" onClick={doCheckOut}><LogOut size={16} /> Thanh toán & trả phòng</button></>}>
          <div className="small mb">Khách: <b>{guest(co.guestId)?.name}</b> · Nhận {fmtDate(co.checkIn)} · Trả thực tế {fmtDate(coBill.outDate)} ({nights(co.checkIn, coBill.outDate)} đêm)</div>
          <table>
            <tbody>
              <tr><td>Tiền phòng <span className="small muted">(giá theo mùa/cuối tuần)</span></td><td className="right">{money(coBill.roomCharge)}</td></tr>
              {h.ordersOf(co.id).map((o) => <tr key={o.id}><td className="small">· {service(o.serviceId)?.name} × {o.qty}</td><td className="right small">{money(o.qty * o.price)}</td></tr>)}
              <tr><td>Tiền dịch vụ</td><td className="right">{money(coBill.serviceCharge)}</td></tr>
              {coBill.promoDiscount > 0 && <tr><td>Khuyến mãi (mã {co.promoCode})</td><td className="right">- {money(coBill.promoDiscount)}</td></tr>}
              <tr><td>Giảm giá thêm</td><td className="right">- {money(coForm.discount)}</td></tr>
              <tr><td>Đã cọc</td><td className="right">- {money(co.deposit)}</td></tr>
              <tr><td className="bold">Còn phải thu</td><td className="right price">{money(coBill.total - coForm.discount - (co.deposit || 0))}</td></tr>
            </tbody>
          </table>
          <div className="grid g2 mt">
            <Field label="Giảm giá (VNĐ)"><input type="number" min={0} value={coForm.discount} onChange={(e) => setCoForm({ ...coForm, discount: Number(e.target.value) || 0 })} /></Field>
            <Field label="Hình thức thanh toán">
              <select value={coForm.method} onChange={(e) => setCoForm({ ...coForm, method: e.target.value })}>
                <option>Tiền mặt</option><option>Chuyển khoản</option><option>Thẻ</option>
              </select>
            </Field>
          </div>
        </Modal>
      )}

      {move && (
        <Modal title={`Đổi phòng – đang ở ${move.booking.roomId}`} onClose={() => setMove(null)}
          footer={<><button className="btn ghost" onClick={() => setMove(null)}>Hủy</button>
            <button className="btn" disabled={!move.roomId} onClick={() => { changeRoom(move.booking.id, move.roomId); notify(`Đã chuyển sang phòng ${move.roomId}`); setMove(null) }}>Xác nhận đổi</button></>}>
          <Field label="Chọn phòng mới (trống đến ngày trả)">
            <select value={move.roomId} onChange={(e) => setMove({ ...move, roomId: e.target.value })}>
              <option value="">-- Chọn --</option>
              {freeRooms(T, move.booking.checkOut).filter((r) => r.status === 'available').map((r) => <option key={r.id} value={r.id}>{r.id} – {roomType(r.typeId)?.name} ({money(roomType(r.typeId)?.price)})</option>)}
            </select>
          </Field>
          <p className="small muted">Giá phòng sẽ tính theo hạng phòng mới. Phòng cũ tự chuyển sang “Đang dọn”.</p>
        </Modal>
      )}

      {editGuest && (
        <Modal title={`Hồ sơ khách ${editGuest.id}`} onClose={() => setEditGuest(null)}
          footer={<><button className="btn ghost" onClick={() => setEditGuest(null)}>Hủy</button><button className="btn" onClick={() => { saveGuest(editGuest); notify('Đã lưu hồ sơ'); setEditGuest(null) }}>Lưu</button></>}>
          <div className="grid g2">
            {[['name', 'Họ tên'], ['phone', 'SĐT'], ['idNumber', 'CCCD/Hộ chiếu'], ['nationality', 'Quốc tịch'], ['address', 'Địa chỉ'], ['email', 'Email']].map(([k, l]) => (
              <Field key={k} label={l}><input value={editGuest[k] || ''} onChange={(e) => setEditGuest({ ...editGuest, [k]: e.target.value })} /></Field>
            ))}
          </div>
          <h4 className="mt">Lịch sử lưu trú</h4>
          <table>
            <tbody>
              {db.bookings.filter((b) => b.guestId === editGuest.id).map((b) => (
                <tr key={b.id}><td>{b.code}</td><td>P.{b.roomId}</td><td className="small">{fmtDate(b.checkIn)} → {fmtDate(b.checkOut)}</td><td><Badge status={b.status} map={BOOKING_STATUS} /></td></tr>
              ))}
            </tbody>
          </table>
        </Modal>
      )}

      {invoice && <InvoiceModal invoice={invoice} onClose={() => setInvoice(null)} />}
    </>
  )
}

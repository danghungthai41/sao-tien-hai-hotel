// TUẦN 3 – Quản lý đặt phòng (lễ tân)
import { useMemo, useState } from 'react'
import { Plus, Check, X, Pencil, Search } from 'lucide-react'
import { useHotel } from '../../context/HotelContext'
import { PageHead, Badge, Modal, Field, BOOKING_STATUS, SOURCE } from '../../components/ui'
import { addDays, fmtDate, money, nights, today } from '../../utils/format'

const emptyForm = () => ({
  name: '', phone: '', idNumber: '', checkIn: today(), checkOut: addDays(today(), 1),
  typeId: '', roomId: '', adults: 2, children: 0, source: 'phone', deposit: 0, note: '', status: 'confirmed',
})

export default function Bookings() {
  const { db, ask, guest, roomType, bill, invoiceOf, freeRooms, isRoomFree, createBooking, confirmBooking, cancelBooking, updateBooking, notify } = useHotel()
  const [tab, setTab] = useState('list')
  const [q, setQ] = useState('')
  const [st, setSt] = useState('active')
  const [src, setSrc] = useState('')
  const [form, setForm] = useState(null)
  const [edit, setEdit] = useState(null)

  const list = useMemo(() => db.bookings
    .filter((b) => (st === 'active' ? ['pending', 'confirmed', 'checked_in'].includes(b.status) : !st || b.status === st))
    .filter((b) => !src || b.source === src)
    .filter((b) => {
      if (!q) return true
      const g = guest(b.guestId)
      return [b.code, b.roomId, g?.name, g?.phone].join(' ').toLowerCase().includes(q.toLowerCase())
    })
    .sort((a, b) => (a.checkIn < b.checkIn ? 1 : -1)), [db, st, src, q, guest])

  const formFree = form && form.checkOut > form.checkIn ? freeRooms(form.checkIn, form.checkOut, form.typeId) : []

  const submitNew = () => {
    if (!form.name || !form.phone) return notify('Nhập tên và số điện thoại khách', 'error')
    if (form.checkOut <= form.checkIn) return notify('Ngày trả phải sau ngày nhận', 'error')
    const b = createBooking({
      guest: { name: form.name, phone: form.phone.replace(/\s/g, ''), idNumber: form.idNumber },
      typeId: form.typeId || undefined, roomId: form.roomId || undefined,
      checkIn: form.checkIn, checkOut: form.checkOut, adults: form.adults, children: form.children,
      source: form.source, deposit: form.deposit, note: form.note, status: form.status,
    })
    if (!b) return notify('Không còn phòng phù hợp trong khoảng ngày này', 'error')
    notify(`Đã tạo đặt phòng ${b.code} – phòng ${b.roomId}`)
    setForm(null)
  }

  const submitEdit = () => {
    if (edit.checkOut <= edit.checkIn) return notify('Ngày trả phải sau ngày nhận', 'error')
    if (!isRoomFree(edit.roomId, edit.checkIn, edit.checkOut, edit.id)) return notify(`Phòng ${edit.roomId} đã có lịch trong khoảng này`, 'error')
    updateBooking(edit.id, {
      checkIn: edit.checkIn, checkOut: edit.checkOut, roomId: edit.roomId, typeId: db.rooms.find((r) => r.id === edit.roomId).typeId,
      deposit: Number(edit.deposit) || 0, note: edit.note, adults: Number(edit.adults),
    })
    notify('Đã cập nhật đặt phòng')
    setEdit(null)
  }

  // --- Timeline 14 ngày ---
  const days = Array.from({ length: 14 }, (_, i) => addDays(today(), i))
  const active = db.bookings.filter((b) => ['pending', 'confirmed', 'checked_in'].includes(b.status))
  const cellBooking = (roomId, d) => active.find((b) => b.roomId === roomId && b.checkIn <= d && d < b.checkOut)

  return (
    <>
      <PageHead week={3} title="Quản lý đặt phòng" desc="Đặt phòng từ website, điện thoại, OTA và khách vãng lai">
        <button className="btn" onClick={() => setForm(emptyForm())}><Plus size={16} /> Tạo đặt phòng</button>
      </PageHead>
      <div className="week-note">Tuần 3: hệ thống tự kiểm tra trùng lịch (giao khoảng ngày nhận–trả) trước khi gán phòng, loại bỏ tình trạng “overbooking” mùa cao điểm.</div>

      <div className="tabs">
        <button className={tab === 'list' ? 'active' : ''} onClick={() => setTab('list')}>Danh sách đặt phòng</button>
        <button className={tab === 'timeline' ? 'active' : ''} onClick={() => setTab('timeline')}>Lịch phòng 14 ngày</button>
      </div>

      {tab === 'list' && (
        <>
          <div className="card mb row">
            <div className="row" style={{ flex: 1, minWidth: 220 }}><Search size={16} className="muted" /><input placeholder="Tìm mã, tên, SĐT, số phòng..." value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <select style={{ width: 'auto' }} value={st} onChange={(e) => setSt(e.target.value)}>
              <option value="active">Đang hiệu lực</option><option value="">Tất cả</option>
              {Object.entries(BOOKING_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <select style={{ width: 'auto' }} value={src} onChange={(e) => setSrc(e.target.value)}>
              <option value="">Mọi nguồn</option>{Object.entries(SOURCE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div className="card table-wrap">
            <table>
              <thead><tr><th>Mã</th><th>Khách</th><th>Phòng</th><th>Nhận – Trả</th><th>Nguồn</th><th>Tạm tính</th><th>Trạng thái</th><th></th></tr></thead>
              <tbody>
                {list.slice(0, 100).map((b) => {
                  const g = guest(b.guestId)
                  return (
                    <tr key={b.id}>
                      <td className="bold">{b.code}</td>
                      <td>{g?.name}<div className="small muted">{g?.phone}</div></td>
                      <td>{b.roomId}<div className="small muted">{roomType(b.typeId)?.name}</div></td>
                      <td className="small">{fmtDate(b.checkIn)} → {fmtDate(b.checkOut)}<div className="muted">{nights(b.checkIn, b.checkOut)} đêm</div></td>
                      <td className="small">{SOURCE[b.source]}</td>
                      <td className="small">{money(invoiceOf(b.id)?.total ?? bill(b).total)}{b.promoCode && <div className="muted">Mã {b.promoCode}</div>}{b.deposit ? <div className="muted">Cọc {money(b.deposit)}</div> : null}</td>
                      <td><Badge status={b.status} map={BOOKING_STATUS} /></td>
                      <td className="right" style={{ whiteSpace: 'nowrap' }}>
                        {b.status === 'pending' && <button className="btn ok sm" title="Xác nhận" onClick={() => { confirmBooking(b.id); notify('Đã xác nhận ' + b.code) }}><Check size={14} /></button>}{' '}
                        {['pending', 'confirmed'].includes(b.status) && <>
                          <button className="btn ghost sm" title="Sửa" onClick={() => setEdit({ ...b })}><Pencil size={14} /></button>{' '}
                          <button className="btn ghost sm" title="Hủy" onClick={() => { ask(`Hủy đặt phòng ${b.code}? Nhập lý do:`, { input: 'Khách báo hủy', danger: true, okText: 'Hủy đặt phòng' }).then((r) => { if (r !== null) { cancelBooking(b.id, r); notify('Đã hủy ' + b.code) } }) }}><X size={14} /></button>
                        </>}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {!list.length && <div className="empty">Không có đặt phòng phù hợp.</div>}
            {list.length > 100 && <div className="small muted mt">Hiển thị 100/{list.length} kết quả – dùng bộ lọc để thu hẹp.</div>}
          </div>
        </>
      )}

      {tab === 'timeline' && (
        <div className="card table-wrap">
          <table className="keep" style={{ fontSize: 12 }}>
            <thead>
              <tr><th>Phòng</th>{days.map((d) => <th key={d} style={{ textAlign: 'center', padding: 6 }}>{d.slice(8)}/{d.slice(5, 7)}</th>)}</tr>
            </thead>
            <tbody>
              {db.rooms.map((r) => (
                <tr key={r.id}>
                  <td className="bold" style={{ padding: 6 }}>{r.id} <span className="muted">{r.typeId}</span></td>
                  {days.map((d) => {
                    const b = cellBooking(r.id, d)
                    const color = b ? (b.status === 'checked_in' ? '#3c7dd9' : b.status === 'confirmed' ? '#2a9d8f' : '#e9a03b') : r.status === 'maintenance' && d === today() ? '#d64545' : null
                    return (
                      <td key={d} title={b ? `${b.code} – ${guest(b.guestId)?.name}` : ''} style={{ padding: 2 }}>
                        <div style={{ height: 22, borderRadius: 4, background: color || '#f1f4f6', color: '#fff', fontSize: 10, overflow: 'hidden', padding: '3px 4px', whiteSpace: 'nowrap' }}>
                          {b && (b.checkIn === d || d === days[0]) ? guest(b.guestId)?.name.split(' ').pop() : ''}
                        </div>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="legend mt">
            <span style={{ '--c': '#3c7dd9' }}>Đang ở</span><span style={{ '--c': '#2a9d8f' }}>Đã xác nhận</span><span style={{ '--c': '#e9a03b' }}>Chờ xác nhận</span><span style={{ '--c': '#d64545' }}>Bảo trì</span>
          </div>
        </div>
      )}

      {form && (
        <Modal title="Tạo đặt phòng mới" onClose={() => setForm(null)} wide
          footer={<><button className="btn ghost" onClick={() => setForm(null)}>Hủy</button><button className="btn" onClick={submitNew}>Tạo đặt phòng</button></>}>
          <div className="grid g3">
            <Field label="Họ tên khách *"><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="Số điện thoại *"><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
            <Field label="CCCD / Hộ chiếu"><input value={form.idNumber} onChange={(e) => setForm({ ...form, idNumber: e.target.value })} /></Field>
            <Field label="Nhận phòng"><input type="date" value={form.checkIn} onChange={(e) => setForm({ ...form, checkIn: e.target.value, roomId: '' })} /></Field>
            <Field label="Trả phòng"><input type="date" value={form.checkOut} onChange={(e) => setForm({ ...form, checkOut: e.target.value, roomId: '' })} /></Field>
            <Field label="Nguồn">
              <select value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}>{Object.entries(SOURCE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            </Field>
            <Field label="Loại phòng">
              <select value={form.typeId} onChange={(e) => setForm({ ...form, typeId: e.target.value, roomId: '' })}>
                <option value="">-- Bất kỳ --</option>{db.roomTypes.map((t) => <option key={t.id} value={t.id}>{t.name} ({money(t.price)})</option>)}
              </select>
            </Field>
            <Field label={`Phòng trống (${formFree.length})`}>
              <select value={form.roomId} onChange={(e) => setForm({ ...form, roomId: e.target.value })}>
                <option value="">-- Tự động gán --</option>{formFree.map((r) => <option key={r.id} value={r.id}>{r.id} – {roomType(r.typeId)?.name}</option>)}
              </select>
            </Field>
            <Field label="Trạng thái">
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="confirmed">Đã xác nhận</option><option value="pending">Chờ xác nhận</option>
              </select>
            </Field>
            <Field label="Người lớn"><input type="number" min={1} value={form.adults} onChange={(e) => setForm({ ...form, adults: e.target.value })} /></Field>
            <Field label="Trẻ em"><input type="number" min={0} value={form.children} onChange={(e) => setForm({ ...form, children: e.target.value })} /></Field>
            <Field label="Tiền cọc (VNĐ)"><input type="number" value={form.deposit} onChange={(e) => setForm({ ...form, deposit: e.target.value })} /></Field>
          </div>
          <div className="mt"><Field label="Ghi chú"><textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></Field></div>
        </Modal>
      )}

      {edit && (
        <Modal title={`Sửa đặt phòng ${edit.code}`} onClose={() => setEdit(null)}
          footer={<><button className="btn ghost" onClick={() => setEdit(null)}>Hủy</button><button className="btn" onClick={submitEdit}>Lưu</button></>}>
          <div className="grid g2">
            <Field label="Nhận phòng"><input type="date" value={edit.checkIn} onChange={(e) => setEdit({ ...edit, checkIn: e.target.value })} /></Field>
            <Field label="Trả phòng"><input type="date" value={edit.checkOut} onChange={(e) => setEdit({ ...edit, checkOut: e.target.value })} /></Field>
            <Field label="Phòng">
              <select value={edit.roomId} onChange={(e) => setEdit({ ...edit, roomId: e.target.value })}>
                {db.rooms.map((r) => <option key={r.id} value={r.id} disabled={!isRoomFree(r.id, edit.checkIn, edit.checkOut, edit.id)}>{r.id} – {roomType(r.typeId)?.name}{!isRoomFree(r.id, edit.checkIn, edit.checkOut, edit.id) ? ' (bận)' : ''}</option>)}
              </select>
            </Field>
            <Field label="Người lớn"><input type="number" value={edit.adults} onChange={(e) => setEdit({ ...edit, adults: e.target.value })} /></Field>
            <Field label="Tiền cọc"><input type="number" value={edit.deposit} onChange={(e) => setEdit({ ...edit, deposit: e.target.value })} /></Field>
          </div>
          <div className="mt"><Field label="Ghi chú"><textarea value={edit.note} onChange={(e) => setEdit({ ...edit, note: e.target.value })} /></Field></div>
        </Modal>
      )}
    </>
  )
}

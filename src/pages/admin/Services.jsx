// TUẦN 5 – Dịch vụ & hóa đơn
import { useState } from 'react'
import { Plus, Trash2, Pencil, Receipt, Download } from 'lucide-react'
import { useHotel } from '../../context/HotelContext'
import { PageHead, Modal, Field } from '../../components/ui'
import InvoiceModal from '../../components/Invoice'
import { addDays, downloadCSV, fmtDateTime, money, today, uid } from '../../utils/format'

export default function Services() {
  const { db, user, ask, guest, service, bill, addServiceOrder, removeServiceOrder, saveService, deleteService, staffById, notify } = useHotel()
  const [tab, setTab] = useState('order')
  const inHouse = db.bookings.filter((b) => b.status === 'checked_in').sort((a, b) => a.roomId.localeCompare(b.roomId))
  const [bkId, setBkId] = useState(inHouse[0]?.id || '')
  const [ord, setOrd] = useState({ serviceId: db.services[0]?.id, qty: 1 })
  const [sv, setSv] = useState(null)
  const [range, setRange] = useState({ from: addDays(today(), -7), to: today(), method: '' })
  const [inv, setInv] = useState(null)
  const cats = [...new Set(db.services.map((s) => s.category))]

  const bk = db.bookings.find((b) => b.id === bkId)
  const orders = db.serviceOrders.filter((o) => o.bookingId === bkId)
  const invoices = db.invoices
    .filter((i) => i.paidAt.slice(0, 10) >= range.from && i.paidAt.slice(0, 10) <= range.to && (!range.method || i.method === range.method))
    .sort((a, b) => (a.paidAt < b.paidAt ? 1 : -1))
  const sum = invoices.reduce((s, i) => s + i.total, 0)

  return (
    <>
      <PageHead week={5} title="Dịch vụ & hóa đơn" desc="Ghi nhận dịch vụ phát sinh và quản lý hóa đơn thanh toán" />
      <div className="week-note">Tuần 5: mọi dịch vụ (hải sản, BBQ, minibar, thuê xe, tour...) được ghi vào phòng ngay khi phát sinh và tự cộng vào hóa đơn khi trả phòng – tránh thất thoát doanh thu.</div>

      <div className="tabs">
        <button className={tab === 'order' ? 'active' : ''} onClick={() => setTab('order')}>Gọi dịch vụ cho phòng</button>
        <button className={tab === 'catalog' ? 'active' : ''} onClick={() => setTab('catalog')}>Danh mục dịch vụ ({db.services.length})</button>
        <button className={tab === 'invoices' ? 'active' : ''} onClick={() => setTab('invoices')}>Hóa đơn</button>
      </div>

      {tab === 'order' && (
        <div className="grid split" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1.4fr)', alignItems: 'start' }}>
          <div className="card">
            <h3>Phòng đang có khách</h3>
            {inHouse.map((b) => (
              <div key={b.id} onClick={() => setBkId(b.id)} className="row between"
                style={{ padding: '9px 10px', borderRadius: 10, cursor: 'pointer', background: b.id === bkId ? 'var(--sky)' : 'transparent' }}>
                <span><b>P.{b.roomId}</b> – {guest(b.guestId)?.name}</span>
                <span className="small muted">{money(bill(b).serviceCharge)}</span>
              </div>
            ))}
            {!inHouse.length && <div className="muted small">Chưa có phòng nào có khách.</div>}
          </div>
          {bk ? (
            <div className="card">
              <h3>Phòng {bk.roomId} – {guest(bk.guestId)?.name}</h3>
              <div className="row mb" style={{ alignItems: 'end' }}>
                <div style={{ flex: 2, minWidth: 200 }}>
                  <Field label="Dịch vụ">
                    <select value={ord.serviceId} onChange={(e) => setOrd({ ...ord, serviceId: e.target.value })}>
                      {cats.map((c) => <optgroup key={c} label={c}>{db.services.filter((s) => s.category === c).map((s) => <option key={s.id} value={s.id}>{s.name} – {money(s.price)}/{s.unit}</option>)}</optgroup>)}
                    </select>
                  </Field>
                </div>
                <div style={{ width: 90 }}><Field label="Số lượng"><input type="number" min={1} value={ord.qty} onChange={(e) => setOrd({ ...ord, qty: e.target.value })} /></Field></div>
                <button className="btn" onClick={() => { if (ord.qty < 1) return; addServiceOrder(bk.id, ord.serviceId, ord.qty); notify('Đã thêm dịch vụ'); setOrd({ ...ord, qty: 1 }) }}><Plus size={16} /> Thêm</button>
              </div>
              <table>
                <thead><tr><th>Thời gian</th><th>Dịch vụ</th><th className="right">SL</th><th className="right">Thành tiền</th><th></th></tr></thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td className="small">{fmtDateTime(o.createdAt)}</td><td>{service(o.serviceId)?.name}</td>
                      <td className="right">{o.qty}</td><td className="right">{money(o.qty * o.price)}</td>
                      <td className="right"><button className="btn ghost sm" onClick={() => removeServiceOrder(o.id)}><Trash2 size={14} /></button></td>
                    </tr>
                  ))}
                  <tr><td colSpan={3} className="right bold">Tổng dịch vụ</td><td className="right bold">{money(bill(bk).serviceCharge)}</td><td></td></tr>
                  <tr><td colSpan={3} className="right muted">Tiền phòng (dự kiến)</td><td className="right muted">{money(bill(bk).roomCharge)}</td><td></td></tr>
                </tbody>
              </table>
            </div>
          ) : <div className="card empty">Chọn một phòng để gọi dịch vụ.</div>}
        </div>
      )}

      {tab === 'catalog' && (
        <>
          {user.role === 'admin' && <button className="btn mb" onClick={() => setSv({ id: '', name: '', category: cats[0], price: '', unit: 'lần', isNew: true })}><Plus size={16} /> Thêm dịch vụ</button>}
          <div className="card table-wrap">
            <table>
              <thead><tr><th>Mã</th><th>Tên dịch vụ</th><th>Nhóm</th><th>Đơn giá</th><th>Đơn vị</th><th>Đã bán</th><th></th></tr></thead>
              <tbody>
                {db.services.map((s) => (
                  <tr key={s.id}>
                    <td>{s.id}</td><td className="bold">{s.name}</td><td><span className="badge">{s.category}</span></td>
                    <td>{money(s.price)}</td><td>{s.unit}</td>
                    <td>{db.serviceOrders.filter((o) => o.serviceId === s.id).reduce((a, o) => a + o.qty, 0)}</td>
                    <td className="right">{user.role === 'admin' && <>
                      <button className="btn ghost sm" onClick={() => setSv({ ...s })}><Pencil size={14} /></button>{' '}
                      <button className="btn ghost sm" onClick={() => { ask(`Xóa dịch vụ “${s.name}”?`, { danger: true, okText: 'Xóa' }).then((ok) => ok && deleteService(s.id)) }}><Trash2 size={14} /></button>
                    </>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'invoices' && (
        <>
          <div className="card mb row" style={{ alignItems: 'end' }}>
            <Field label="Từ ngày"><input type="date" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} /></Field>
            <Field label="Đến ngày"><input type="date" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} /></Field>
            <Field label="Hình thức">
              <select value={range.method} onChange={(e) => setRange({ ...range, method: e.target.value })}><option value="">Tất cả</option><option>Tiền mặt</option><option>Chuyển khoản</option><option>Thẻ</option></select>
            </Field>
            <div style={{ marginLeft: 'auto' }} className="right">
              <div className="small muted">{invoices.length} hóa đơn</div>
              <div className="price">{money(sum)}</div>
            </div>
            <button className="btn ghost" onClick={() => downloadCSV(`hoa-don-${range.from}-${range.to}.csv`, [
              ['Số HĐ', 'Thời gian', 'Phòng', 'Khách', 'Tiền phòng', 'Dịch vụ', 'Giảm giá', 'Tổng', 'Hình thức'],
              ...invoices.map((i) => { const b = db.bookings.find((x) => x.id === i.bookingId); return [i.id, fmtDateTime(i.paidAt), b?.roomId, guest(b?.guestId)?.name, i.roomCharge, i.serviceCharge, i.discount, i.total, i.method] }),
            ])}><Download size={16} /> Xuất CSV</button>
          </div>
          <div className="card table-wrap">
            <table>
              <thead><tr><th>Số HĐ</th><th>Thời gian</th><th>Phòng</th><th>Khách</th><th className="right">Phòng</th><th className="right">Dịch vụ</th><th className="right">Tổng</th><th>Hình thức</th><th>Thu ngân</th><th></th></tr></thead>
              <tbody>
                {invoices.slice(0, 150).map((i) => {
                  const b = db.bookings.find((x) => x.id === i.bookingId)
                  return (
                    <tr key={i.id}>
                      <td className="small">{i.id}</td><td className="small">{fmtDateTime(i.paidAt)}</td><td>{b?.roomId}</td><td>{guest(b?.guestId)?.name}</td>
                      <td className="right small">{money(i.roomCharge)}</td><td className="right small">{money(i.serviceCharge)}</td><td className="right bold">{money(i.total)}</td>
                      <td className="small">{i.method}</td><td className="small">{staffById(i.staffId)?.name}</td>
                      <td><button className="btn ghost sm" onClick={() => setInv(i)}><Receipt size={14} /></button></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {!invoices.length && <div className="empty">Không có hóa đơn trong khoảng thời gian này.</div>}
          </div>
        </>
      )}

      {sv && (
        <Modal title={sv.isNew ? 'Thêm dịch vụ' : 'Sửa dịch vụ'} onClose={() => setSv(null)}
          footer={<><button className="btn ghost" onClick={() => setSv(null)}>Hủy</button>
            <button className="btn" onClick={() => {
              if (!sv.name || !sv.price) return notify('Nhập tên và giá', 'error')
              const { isNew, ...data } = sv
              saveService({ ...data, id: isNew ? uid('SV') : data.id, price: Number(data.price) })
              notify('Đã lưu dịch vụ'); setSv(null)
            }}>Lưu</button></>}>
          <div className="grid g2">
            <Field label="Tên dịch vụ"><input value={sv.name} onChange={(e) => setSv({ ...sv, name: e.target.value })} /></Field>
            <Field label="Nhóm"><input list="cats" value={sv.category} onChange={(e) => setSv({ ...sv, category: e.target.value })} /><datalist id="cats">{cats.map((c) => <option key={c} value={c} />)}</datalist></Field>
            <Field label="Đơn giá (VNĐ)"><input type="number" value={sv.price} onChange={(e) => setSv({ ...sv, price: e.target.value })} /></Field>
            <Field label="Đơn vị tính"><input value={sv.unit} onChange={(e) => setSv({ ...sv, unit: e.target.value })} /></Field>
          </div>
        </Modal>
      )}
      {inv && <InvoiceModal invoice={inv} onClose={() => setInv(null)} />}
    </>
  )
}

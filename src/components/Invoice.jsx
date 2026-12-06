// Mẫu hóa đơn in cho khách (Tuần 5)
import { Printer } from 'lucide-react'
import { useHotel } from '../context/HotelContext'
import { fmtDate, fmtDateTime, money, nights } from '../utils/format'
import { Modal } from './ui'

export default function InvoiceModal({ invoice, onClose }) {
  const { db, guest, roomType, service, staffById, hotel: HOTEL } = useHotel()
  const b = db.bookings.find((x) => x.id === invoice.bookingId)
  const g = guest(b?.guestId)
  const t = roomType(b?.typeId)
  const orders = db.serviceOrders.filter((o) => o.bookingId === invoice.bookingId)
  const due = invoice.total - (invoice.deposit || 0)

  return (
    <Modal title="Hóa đơn thanh toán" onClose={onClose}
      footer={<><button className="btn ghost" onClick={onClose}>Đóng</button><button className="btn" onClick={() => window.print()}><Printer size={16} /> In hóa đơn</button></>}>
      <div className="printable invoice">
        <div style={{ textAlign: 'center' }}>
          <h2 className="serif" style={{ margin: 0 }}>{HOTEL.name.toUpperCase()}</h2>
          <div className="small">{HOTEL.address}</div>
          <div className="small">Hotline: {HOTEL.hotline} · {HOTEL.email}</div>
          <h3 style={{ marginTop: 14 }}>HÓA ĐƠN THANH TOÁN</h3>
          <div className="small muted">Số: {invoice.id} · {fmtDateTime(invoice.paidAt)}</div>
        </div>
        <div className="grid g2 mt small">
          <div>Khách hàng: <b>{g?.name}</b><br />SĐT: {g?.phone}<br />CCCD: {g?.idNumber || '—'}</div>
          <div>Mã đặt phòng: <b>{b?.code}</b><br />Phòng: <b>{b?.roomId}</b> – {t?.name}<br />{fmtDate(b?.checkIn)} → {fmtDate(b?.checkOut)}</div>
        </div>
        <table className="mt">
          <thead><tr><th>Nội dung</th><th className="right">SL</th><th className="right">Đơn giá</th><th className="right">Thành tiền</th></tr></thead>
          <tbody>
            <tr><td>Tiền phòng {t?.name}<div className="small muted">Giá theo mùa/cuối tuần, đơn giá trung bình</div></td><td className="right">{nights(b.checkIn, b.checkOut)} đêm</td><td className="right">{money(invoice.roomCharge / nights(b.checkIn, b.checkOut))}</td><td className="right">{money(invoice.roomCharge)}</td></tr>
            {orders.map((o) => (
              <tr key={o.id}><td>{service(o.serviceId)?.name || 'Dịch vụ'}</td><td className="right">{o.qty}</td><td className="right">{money(o.price)}</td><td className="right">{money(o.qty * o.price)}</td></tr>
            ))}
            <tr><td colSpan={3} className="right">Cộng tiền phòng + dịch vụ</td><td className="right">{money(invoice.roomCharge + invoice.serviceCharge)}</td></tr>
            {invoice.discount > 0 && <tr><td colSpan={3} className="right">Giảm giá{invoice.promoCode ? ` (gồm mã ${invoice.promoCode})` : ''}</td><td className="right">- {money(invoice.discount)}</td></tr>}
            <tr><td colSpan={3} className="right bold">TỔNG THANH TOÁN</td><td className="right bold">{money(invoice.total)}</td></tr>
            {invoice.deposit > 0 && <tr><td colSpan={3} className="right">Đã đặt cọc</td><td className="right">- {money(invoice.deposit)}</td></tr>}
            {invoice.deposit > 0 && <tr><td colSpan={3} className="right bold">Còn phải thu</td><td className="right bold" style={{ color: 'var(--coral)' }}>{money(due)}</td></tr>}
          </tbody>
        </table>
        <div className="row between mt small">
          <span>Hình thức: <b>{invoice.method}</b></span>
          <span>Thu ngân: {staffById(invoice.staffId)?.name || '—'}</span>
        </div>
        <p className="small muted" style={{ textAlign: 'center', marginTop: 20 }}>Cảm ơn Quý khách đã lựa chọn {HOTEL.name}. Hẹn gặp lại!</p>
      </div>
    </Modal>
  )
}

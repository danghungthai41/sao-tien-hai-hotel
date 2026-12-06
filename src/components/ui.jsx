// Các component giao diện dùng chung
import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { useHotel } from '../context/HotelContext'

export const ROOM_STATUS = {
  available: 'Phòng trống',
  occupied: 'Có khách',
  reserved: 'Đã đặt (đến hôm nay)',
  cleaning: 'Đang dọn',
  maintenance: 'Bảo trì',
}
export const BOOKING_STATUS = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  checked_in: 'Đang ở',
  checked_out: 'Đã trả phòng',
  cancelled: 'Đã hủy',
}
export const SOURCE = { website: 'Website', 'walk-in': 'Khách vãng lai', phone: 'Điện thoại', ota: 'OTA (Booking/Agoda)' }
export const TASK_STATUS = { todo: 'Cần làm', doing: 'Đang làm', done: 'Hoàn thành' }

export function Badge({ status, map, children }) {
  return <span className={`badge ${status}`}>{children || map?.[status] || status}</span>
}

export function Modal({ title, onClose, children, footer, wide }) {
  // Đóng hộp thoại bằng phím Esc
  useEffect(() => {
    const h = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${wide ? 'wide' : ''}`}>
        <div className="modal-head no-print">
          <h3 style={{ margin: 0 }}>{title}</h3>
          <button className="x" onClick={onClose} aria-label="Đóng"><X size={20} /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot no-print">{footer}</div>}
      </div>
    </div>
  )
}

export function PageHead({ week, title, desc, children }) {
  return (
    <div className="page-head">
      <div>
        {week && <span className="badge week">Tuần {week}</span>}
        <h1>{title}</h1>
        {desc && <div className="muted small">{desc}</div>}
      </div>
      <div className="row">{children}</div>
    </div>
  )
}

export function Stat({ icon: Icon, label, value, color }) {
  return (
    <div className="card stat">
      <div className="ic" style={color ? { background: color + '22', color } : undefined}><Icon size={22} /></div>
      <div>
        <div className="v">{value}</div>
        <div className="l">{label}</div>
      </div>
    </div>
  )
}

export function Toast() {
  const { toast } = useHotel()
  if (!toast) return null
  return <div className={`toast ${toast.type}`} key={toast.id}>{toast.msg}</div>
}

export function Field({ label, children }) {
  return <label className="field">{label}{children}</label>
}

export function Stars({ n }) {
  return <span className="stars">{'★'.repeat(n)}{'☆'.repeat(5 - n)}</span>
}

// Hộp thoại xác nhận dùng chung (gọi qua ask() trong HotelContext)
export function ConfirmDialog() {
  const { dialog, closeDialog } = useHotel()
  const [val, setVal] = useState('')
  useEffect(() => { setVal(dialog?.input ?? '') }, [dialog])
  if (!dialog) return null
  const ok = () => closeDialog(dialog.input !== null ? val : true)
  const cancel = () => closeDialog(dialog.input !== null ? null : false)
  return (
    <Modal title="Xác nhận" onClose={cancel}
      footer={<><button className="btn ghost" onClick={cancel}>Hủy</button><button className={`btn ${dialog.danger ? 'danger' : ''}`} onClick={ok}>{dialog.okText}</button></>}>
      <p style={{ marginTop: 0 }}>{dialog.message}</p>
      {dialog.input !== null && <input autoFocus value={val} onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && ok()} />}
    </Modal>
  )
}

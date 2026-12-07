// TUẦN 7 – Nhân sự, phân quyền & ca làm việc
import { useState } from 'react'
import { Plus, Pencil, Lock, Unlock, Trash2, Check, X } from 'lucide-react'
import { useHotel } from '../../context/HotelContext'
import { PageHead, Modal, Field } from '../../components/ui'
import { MENU } from '../../components/AdminLayout'
import { ROLES } from '../../data/seed'
import { addDays, fmtDateTime, today } from '../../utils/format'

const SHIFTS = ['Sáng (6h–14h)', 'Chiều (14h–22h)', 'Đêm (22h–6h)']

export default function Staff() {
  const { db, user, saveStaff, saveShift, deleteShift, staffById, notify } = useHotel()
  const [tab, setTab] = useState('staff')
  const [form, setForm] = useState(null)
  const [shiftForm, setShiftForm] = useState(null)
  const days = Array.from({ length: 7 }, (_, i) => addDays(today(), i))

  const submit = () => {
    if (!form.name || !form.username || !form.password) return notify('Nhập đủ họ tên, tài khoản, mật khẩu', 'error')
    if (db.staff.some((s) => s.username === form.username && s.id !== form.id)) return notify('Tên đăng nhập đã tồn tại', 'error')
    saveStaff(form)
    notify('Đã lưu nhân viên')
    setForm(null)
  }

  return (
    <>
      <PageHead week={7} title="Nhân sự & phân quyền" desc="Tài khoản, vai trò, lịch ca và nhật ký hệ thống">
        {tab === 'staff' && <button className="btn" onClick={() => setForm({ id: '', name: '', role: 'reception', phone: '', username: '', password: '123456', active: true })}><Plus size={16} /> Thêm nhân viên</button>}
        {tab === 'shift' && <button className="btn" onClick={() => setShiftForm({ staffId: db.staff[1]?.id, date: today(), shift: SHIFTS[0] })}><Plus size={16} /> Phân ca</button>}
      </PageHead>
      <div className="week-note">Tuần 7: mỗi nhân viên có tài khoản riêng; menu và quyền thao tác hiển thị theo vai trò. Mọi thao tác quan trọng được ghi nhật ký để truy vết.</div>

      <div className="tabs">
        <button className={tab === 'staff' ? 'active' : ''} onClick={() => setTab('staff')}>Nhân viên</button>
        <button className={tab === 'perm' ? 'active' : ''} onClick={() => setTab('perm')}>Ma trận phân quyền</button>
        <button className={tab === 'shift' ? 'active' : ''} onClick={() => setTab('shift')}>Lịch ca 7 ngày</button>
        <button className={tab === 'log' ? 'active' : ''} onClick={() => setTab('log')}>Nhật ký hoạt động</button>
      </div>

      {tab === 'staff' && (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Mã</th><th>Họ tên</th><th>Vai trò</th><th>SĐT</th><th>Tài khoản</th><th>Trạng thái</th><th></th></tr></thead>
            <tbody>
              {db.staff.map((s) => (
                <tr key={s.id}>
                  <td>{s.id}</td><td className="bold">{s.name}</td><td><span className="badge">{ROLES[s.role]}</span></td>
                  <td>{s.phone}</td><td>{s.username}</td>
                  <td><span className={`badge ${s.active ? 'ok' : 'cancelled'}`}>{s.active ? 'Hoạt động' : 'Đã khóa'}</span></td>
                  <td className="right">
                    <button className="btn ghost sm" onClick={() => setForm({ ...s })}><Pencil size={14} /></button>{' '}
                    {s.id !== user.id && <button className="btn ghost sm" title={s.active ? 'Khóa' : 'Mở khóa'} onClick={() => { saveStaff({ ...s, active: !s.active }); notify(s.active ? 'Đã khóa tài khoản' : 'Đã mở khóa') }}>{s.active ? <Lock size={14} /> : <Unlock size={14} />}</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'perm' && (
        <div className="card table-wrap">
          <table className="keep">
            <thead><tr><th>Chức năng</th><th>Tuần</th>{Object.values(ROLES).map((r) => <th key={r} style={{ textAlign: 'center' }}>{r}</th>)}</tr></thead>
            <tbody>
              {MENU.map((m) => (
                <tr key={m.to}>
                  <td className="bold">{m.label}</td><td>T{m.week}</td>
                  {Object.keys(ROLES).map((r) => (
                    <td key={r} style={{ textAlign: 'center' }}>{m.roles.includes(r) ? <Check size={18} color="var(--ok)" /> : <X size={18} color="#c9d1d8" />}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="small muted mt">Quyền được kiểm tra ở cả menu và route (truy cập trực tiếp URL không đúng quyền sẽ bị chặn).</p>
        </div>
      )}

      {tab === 'shift' && (
        <div className="card table-wrap">
          <table className="keep">
            <thead><tr><th>Ca</th>{days.map((d) => <th key={d}>{new Date(d + 'T00:00').toLocaleDateString('vi-VN', { weekday: 'short' })} {d.slice(8)}/{d.slice(5, 7)}</th>)}</tr></thead>
            <tbody>
              {SHIFTS.map((sh) => (
                <tr key={sh}>
                  <td className="bold small">{sh}</td>
                  {days.map((d) => (
                    <td key={d} style={{ verticalAlign: 'top' }}>
                      {db.shifts.filter((s) => s.date === d && s.shift === sh).map((s) => (
                        <div key={s.id} className="small row between" style={{ background: 'var(--sky)', borderRadius: 6, padding: '3px 6px', marginBottom: 4, flexWrap: 'nowrap' }}>
                          <span>{staffById(s.staffId)?.name.split(' ').slice(-2).join(' ')}</span>
                          <button className="x" style={{ padding: 0 }} onClick={() => deleteShift(s.id)}><Trash2 size={12} /></button>
                        </div>
                      ))}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'log' && (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Thời gian</th><th>Người thực hiện</th><th>Hoạt động</th></tr></thead>
            <tbody>
              {(db.logs || []).map((l) => <tr key={l.id}><td className="small">{fmtDateTime(l.at)}</td><td>{l.by}</td><td>{l.text}</td></tr>)}
            </tbody>
          </table>
          {!(db.logs || []).length && <div className="empty">Chưa có hoạt động nào được ghi nhận. Hãy thử đặt phòng, check-in...</div>}
        </div>
      )}

      {form && (
        <Modal title={form.id ? 'Sửa nhân viên' : 'Thêm nhân viên'} onClose={() => setForm(null)}
          footer={<><button className="btn ghost" onClick={() => setForm(null)}>Hủy</button><button className="btn" onClick={submit}>Lưu</button></>}>
          <div className="grid g2">
            <Field label="Họ tên"><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="Số điện thoại"><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
            <Field label="Vai trò">
              <select value={form.role} disabled={form.id === user.id} onChange={(e) => setForm({ ...form, role: e.target.value })}>{Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            </Field>
            <Field label="Tên đăng nhập"><input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value.trim() })} /></Field>
            <Field label="Mật khẩu"><input type="text" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></Field>
          </div>
        </Modal>
      )}

      {shiftForm && (
        <Modal title="Phân ca làm việc" onClose={() => setShiftForm(null)}
          footer={<><button className="btn ghost" onClick={() => setShiftForm(null)}>Hủy</button><button className="btn" onClick={() => { saveShift(shiftForm); notify('Đã phân ca'); setShiftForm(null) }}>Lưu</button></>}>
          <div className="grid g3">
            <Field label="Nhân viên"><select value={shiftForm.staffId} onChange={(e) => setShiftForm({ ...shiftForm, staffId: e.target.value })}>{db.staff.filter((s) => s.active).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
            <Field label="Ngày"><input type="date" value={shiftForm.date} onChange={(e) => setShiftForm({ ...shiftForm, date: e.target.value })} /></Field>
            <Field label="Ca"><select value={shiftForm.shift} onChange={(e) => setShiftForm({ ...shiftForm, shift: e.target.value })}>{SHIFTS.map((s) => <option key={s}>{s}</option>)}</select></Field>
          </div>
        </Modal>
      )}
    </>
  )
}

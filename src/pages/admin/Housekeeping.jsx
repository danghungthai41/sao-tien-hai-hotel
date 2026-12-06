// TUẦN 6 – Buồng phòng & bảo trì
import { useState } from 'react'
import { Plus, ArrowRight, Check, Trash2, Wrench, Sparkles } from 'lucide-react'
import { useHotel } from '../../context/HotelContext'
import { PageHead, Modal, Field, Stat, TASK_STATUS } from '../../components/ui'
import { fmtDateTime } from '../../utils/format'

const PRIORITY = { high: 'Gấp', normal: 'Bình thường', low: 'Thấp' }

export default function Housekeeping() {
  const { db, user, roomType, staffById, saveTask, moveTask, deleteTask, notify } = useHotel()
  const [mine, setMine] = useState(user.role === 'housekeeping')
  const [form, setForm] = useState(null)
  const hkStaff = db.staff.filter((s) => s.role === 'housekeeping' && s.active)

  const tasks = db.tasks.filter((t) => !mine || !t.assigneeId || t.assigneeId === user.id)
  const counts = db.rooms.reduce((a, r) => ({ ...a, [r.status]: (a[r.status] || 0) + 1 }), {})
  const doneToday = db.tasks.filter((t) => t.status === 'done' && t.doneAt?.slice(0, 10) === new Date().toISOString().slice(0, 10)).length

  const submit = () => {
    if (!form.roomId) return notify('Chọn phòng', 'error')
    saveTask({ ...form, status: 'todo' })
    notify('Đã tạo công việc')
    setForm(null)
  }

  return (
    <>
      <PageHead week={6} title="Buồng phòng & bảo trì" desc="Điều phối dọn phòng, xử lý sự cố thiết bị">
        <label className="row small" style={{ cursor: 'pointer' }}><input type="checkbox" style={{ width: 'auto' }} checked={mine} onChange={(e) => setMine(e.target.checked)} /> Chỉ việc của tôi</label>
        <button className="btn" onClick={() => setForm({ roomId: '', type: 'clean', priority: 'normal', assigneeId: '', note: '' })}><Plus size={16} /> Tạo công việc</button>
      </PageHead>
      <div className="week-note">Tuần 6: khi lễ tân check-out, hệ thống tự tạo việc dọn phòng; buồng phòng bấm “Hoàn thành” thì phòng tự chuyển sang “Trống” để lễ tân bán tiếp – không cần gọi điện qua lại.</div>

      <div className="grid g4 mb">
        <Stat icon={Sparkles} label="Phòng cần dọn" value={counts.cleaning || 0} color="#8a67d1" />
        <Stat icon={Wrench} label="Phòng đang bảo trì" value={counts.maintenance || 0} color="#d64545" />
        <Stat icon={ArrowRight} label="Việc chưa hoàn thành" value={db.tasks.filter((t) => t.status !== 'done').length} color="#e9a03b" />
        <Stat icon={Check} label="Hoàn thành hôm nay" value={doneToday} color="#2a9d8f" />
      </div>

      <div className="kanban">
        {Object.entries(TASK_STATUS).map(([st, label]) => {
          const list = tasks.filter((t) => t.status === st).sort((a, b) => (a.priority === 'high' ? -1 : 1) - (b.priority === 'high' ? -1 : 1))
          return (
            <div className="col" key={st}>
              <h4><span>{label}</span><span className="badge">{list.length}</span></h4>
              {list.slice(0, st === 'done' ? 15 : 100).map((t) => (
                <div className="task" key={t.id}>
                  <div className="row between">
                    <b style={{ fontSize: 17 }}>P.{t.roomId}</b>
                    <span className={`badge ${t.type === 'maintenance' ? 'maintenance' : 'cleaning'}`}>{t.type === 'maintenance' ? 'Bảo trì' : 'Dọn phòng'}</span>
                  </div>
                  <div className="small muted">{roomType(db.rooms.find((r) => r.id === t.roomId)?.typeId)?.name}</div>
                  <div className="small" style={{ margin: '6px 0' }}>{t.note}</div>
                  <div className="row small" style={{ gap: 6 }}>
                    {t.priority === 'high' && <span className="badge high">Gấp</span>}
                    <span className="muted">{staffById(t.assigneeId)?.name || 'Chưa phân công'}</span>
                  </div>
                  <div className="small muted">{fmtDateTime(t.createdAt)}</div>
                  <div className="row mt" style={{ marginTop: 8, gap: 6 }}>
                    {st === 'todo' && <button className="btn sm" onClick={() => moveTask(t.id, 'doing')}>Bắt đầu <ArrowRight size={13} /></button>}
                    {st !== 'done' && <button className="btn ok sm" onClick={() => { moveTask(t.id, 'done'); notify(`Phòng ${t.roomId} đã sẵn sàng`) }}><Check size={13} /> Hoàn thành</button>}
                    {st === 'todo' && user.role !== 'housekeeping' && (
                      <select style={{ width: 'auto', padding: '4px 6px', fontSize: 12 }} value={t.assigneeId} onChange={(e) => saveTask({ ...t, assigneeId: e.target.value })}>
                        <option value="">Phân công...</option>{hkStaff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                    )}
                    {st === 'done' && user.role === 'admin' && <button className="btn ghost sm" onClick={() => deleteTask(t.id)}><Trash2 size={13} /></button>}
                  </div>
                </div>
              ))}
              {!list.length && <div className="muted small empty">Trống</div>}
            </div>
          )
        })}
      </div>

      {form && (
        <Modal title="Tạo công việc buồng phòng / báo hỏng" onClose={() => setForm(null)}
          footer={<><button className="btn ghost" onClick={() => setForm(null)}>Hủy</button><button className="btn" onClick={submit}>Tạo</button></>}>
          <div className="grid g2">
            <Field label="Loại công việc">
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value, priority: e.target.value === 'maintenance' ? 'high' : form.priority })}>
                <option value="clean">Dọn phòng</option><option value="maintenance">Bảo trì / sửa chữa</option>
              </select>
            </Field>
            <Field label="Phòng">
              <select value={form.roomId} onChange={(e) => setForm({ ...form, roomId: e.target.value })}>
                <option value="">-- Chọn phòng --</option>{db.rooms.map((r) => <option key={r.id} value={r.id}>{r.id} ({r.status})</option>)}
              </select>
            </Field>
            <Field label="Mức ưu tiên">
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>{Object.entries(PRIORITY).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            </Field>
            <Field label="Giao cho">
              <select value={form.assigneeId} onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}>
                <option value="">-- Chưa phân công --</option>{hkStaff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </Field>
          </div>
          <div className="mt"><Field label="Mô tả"><textarea value={form.note} placeholder="VD: Điều hòa không mát, thay khăn tắm..." onChange={(e) => setForm({ ...form, note: e.target.value })} /></Field></div>
          {form.type === 'maintenance' && <p className="small muted">Phòng trống sẽ bị khóa (trạng thái “Bảo trì”) cho tới khi công việc hoàn thành.</p>}
        </Modal>
      )}
    </>
  )
}

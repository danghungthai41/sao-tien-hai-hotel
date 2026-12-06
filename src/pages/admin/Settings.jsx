// TUẦN 10 – Cài đặt hệ thống, sao lưu / khôi phục & kiểm thử
import { useMemo, useRef, useState } from 'react'
import { Save, Download, Upload, Copy, RotateCcw, ShieldCheck, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react'
import { useHotel } from '../../context/HotelContext'
import { PageHead, Field, Stat } from '../../components/ui'
import { runIntegrityChecks, TEST_CASES } from '../../utils/integrity'
import { fmtDateTime, today } from '../../utils/format'

const RESULT = { pass: 'Đạt', fail: 'Không đạt', '': 'Chưa test' }

export default function Settings() {
  const { db, hotel, saveSettings, importData, resetData, setTestResult, notify, ask } = useHotel()
  const [tab, setTab] = useState('info')
  const [info, setInfo] = useState({ ...hotel })
  const [checkedAt, setCheckedAt] = useState(null)
  const fileRef = useRef(null)
  const checks = useMemo(() => (checkedAt ? runIntegrityChecks(db) : []), [db, checkedAt])

  const sizeKB = Math.round(new Blob([JSON.stringify(db)]).size / 1024)
  const counts = [
    ['Phòng', db.rooms.length], ['Đặt phòng', db.bookings.length], ['Khách hàng', db.guests.length],
    ['Hóa đơn', db.invoices.length], ['Dịch vụ đã gọi', db.serviceOrders.length], ['Nhật ký', (db.logs || []).length],
  ]

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify({ app: 'sao-hai-tien-hms', exportedAt: new Date().toISOString(), ...db }, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `sao-luu-sao-hai-tien-${today()}.json`
    a.click()
    URL.revokeObjectURL(a.href)
    notify('Đã tạo file sao lưu')
  }
  const copyJSON = async () => {
    try { await navigator.clipboard.writeText(JSON.stringify(db)); notify('Đã sao chép dữ liệu vào clipboard') } catch { notify('Trình duyệt không cho phép sao chép', 'error') }
  }
  const onFile = (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    const reader = new FileReader()
    reader.onload = async () => {
      try {
        const data = JSON.parse(reader.result)
        const ok = await ask(`Khôi phục từ “${f.name}”? Dữ liệu hiện tại sẽ bị thay thế.`, { danger: true, okText: 'Khôi phục' })
        if (ok) {
          const done = importData(data)
          notify(done ? 'Đã khôi phục dữ liệu' : 'File không đúng định dạng sao lưu', done ? 'success' : 'error')
        }
      } catch { notify('File không phải JSON hợp lệ', 'error') }
      e.target.value = ''
    }
    reader.readAsText(f)
  }

  const passCount = TEST_CASES.filter((t) => db.testResults?.[t.id] === 'pass').length
  const failCount = TEST_CASES.filter((t) => db.testResults?.[t.id] === 'fail').length

  return (
    <>
      <PageHead week={10} title="Cài đặt, sao lưu & kiểm thử" desc="Hoàn thiện, đảm bảo an toàn dữ liệu và kiểm thử trước khi bàn giao" />
      <div className="week-note">Tuần 10: khách sạn tự sửa thông tin hiển thị trên website, sao lưu/khôi phục dữ liệu định kỳ, hệ thống tự kiểm tra lỗi dữ liệu và có bộ kịch bản kiểm thử để nghiệm thu.</div>

      <div className="tabs">
        <button className={tab === 'info' ? 'active' : ''} onClick={() => setTab('info')}>Thông tin khách sạn</button>
        <button className={tab === 'backup' ? 'active' : ''} onClick={() => setTab('backup')}>Sao lưu & khôi phục</button>
        <button className={tab === 'check' ? 'active' : ''} onClick={() => setTab('check')}>Tự kiểm tra hệ thống</button>
        <button className={tab === 'tests' ? 'active' : ''} onClick={() => setTab('tests')}>Kịch bản kiểm thử ({passCount}/{TEST_CASES.length})</button>
      </div>

      {tab === 'info' && (
        <div className="card">
          <div className="grid g2">
            {[['name', 'Tên khách sạn'], ['slogan', 'Khẩu hiệu'], ['address', 'Địa chỉ'], ['hotline', 'Hotline'], ['phone', 'Điện thoại bàn'], ['email', 'Email'], ['checkInTime', 'Giờ nhận phòng'], ['checkOutTime', 'Giờ trả phòng']].map(([k, l]) => (
              <Field key={k} label={l}><input value={info[k] || ''} onChange={(e) => setInfo({ ...info, [k]: e.target.value })} /></Field>
            ))}
            <Field label="Vĩ độ (bản đồ)"><input type="number" step="0.000001" value={info.mapLat} onChange={(e) => setInfo({ ...info, mapLat: Number(e.target.value) })} /></Field>
            <Field label="Kinh độ (bản đồ)"><input type="number" step="0.000001" value={info.mapLng} onChange={(e) => setInfo({ ...info, mapLng: Number(e.target.value) })} /></Field>
          </div>
          <button className="btn mt" onClick={() => { if (!info.name) return notify('Tên khách sạn không được trống', 'error'); saveSettings({ hotel: info }); notify('Đã lưu – website và hóa đơn cập nhật ngay') }}><Save size={16} /> Lưu thông tin</button>
          <p className="small muted">Thông tin này hiển thị ở trang chủ, chân trang, trang đặt phòng và mẫu hóa đơn.</p>
        </div>
      )}

      {tab === 'backup' && (
        <div className="grid g2" style={{ alignItems: 'start' }}>
          <div className="card">
            <h3>Dữ liệu hiện tại</h3>
            <table><tbody>{counts.map(([l, v]) => <tr key={l}><td>{l}</td><td className="right bold">{v}</td></tr>)}<tr><td>Dung lượng</td><td className="right">{sizeKB} KB</td></tr></tbody></table>
            <p className="small muted">Dữ liệu đang lưu trong trình duyệt (localStorage). Nên sao lưu cuối mỗi ngày hoặc trước khi đổi máy.</p>
          </div>
          <div className="card">
            <h3>Thao tác</h3>
            <div className="grid">
              <button className="btn" onClick={exportJSON}><Download size={16} /> Tải file sao lưu (.json)</button>
              <button className="btn ghost" onClick={copyJSON}><Copy size={16} /> Sao chép dữ liệu (clipboard)</button>
              <button className="btn ghost" onClick={() => fileRef.current?.click()}><Upload size={16} /> Khôi phục từ file sao lưu</button>
              <input ref={fileRef} type="file" accept=".json,application/json" style={{ display: 'none' }} onChange={onFile} />
              <button className="btn danger" onClick={() => ask('Xóa toàn bộ và nạp lại dữ liệu mẫu?', { danger: true, okText: 'Khôi phục mẫu' }).then((ok) => ok && resetData())}><RotateCcw size={16} /> Khôi phục dữ liệu mẫu</button>
            </div>
          </div>
        </div>
      )}

      {tab === 'check' && (
        <>
          <div className="card mb row between">
            <div>
              <b>Kiểm tra toàn vẹn dữ liệu</b>
              <div className="small muted">Phát hiện trùng phòng, sai trạng thái, hóa đơn cộng sai, thiếu CCCD… {checkedAt && `· Lần chạy: ${fmtDateTime(checkedAt)}`}</div>
            </div>
            <button className="btn" onClick={() => { setCheckedAt(new Date().toISOString()); notify('Đã chạy kiểm tra') }}><ShieldCheck size={16} /> Chạy kiểm tra</button>
          </div>
          {checkedAt && (
            <>
              <div className="grid g3 mb">
                <Stat icon={CheckCircle2} label="Đạt" value={checks.filter((c) => c.ok).length} color="#2a9d8f" />
                <Stat icon={AlertTriangle} label="Cảnh báo" value={checks.filter((c) => !c.ok && c.level === 'warning').length} color="#e9a03b" />
                <Stat icon={XCircle} label="Lỗi" value={checks.filter((c) => !c.ok && c.level === 'error').length} color="#d64545" />
              </div>
              <div className="card">
                {checks.map((c) => (
                  <div key={c.name} style={{ padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
                    <div className="row">
                      {c.ok ? <CheckCircle2 size={18} color="var(--ok)" /> : c.level === 'warning' ? <AlertTriangle size={18} color="var(--warn)" /> : <XCircle size={18} color="var(--bad)" />}
                      <b>{c.name}</b>
                      {!c.ok && <span className="small muted">({c.count} mục)</span>}
                    </div>
                    {!c.ok && <ul className="small muted" style={{ margin: '4px 0 0 28px' }}>{c.details.map((d) => <li key={d}>{d}</li>)}</ul>}
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}

      {tab === 'tests' && (
        <div className="card table-wrap">
          <div className="row mb small"><span className="badge ok">Đạt: {passCount}</span><span className="badge cancelled">Không đạt: {failCount}</span><span className="badge">Chưa test: {TEST_CASES.length - passCount - failCount}</span></div>
          <table>
            <thead><tr><th>Mã</th><th>Phân hệ</th><th>Thao tác</th><th>Kết quả mong đợi</th><th>Kết quả</th></tr></thead>
            <tbody>
              {TEST_CASES.map((t) => {
                const r = db.testResults?.[t.id] || ''
                return (
                  <tr key={t.id}>
                    <td className="bold">{t.id}</td><td className="small">{t.module}</td><td className="small">{t.step}</td><td className="small">{t.expect}</td>
                    <td>
                      <select value={r} onChange={(e) => setTestResult(t.id, e.target.value)} style={{ width: 'auto', padding: '4px 8px', fontSize: 13, background: r === 'pass' ? '#e1f4ef' : r === 'fail' ? '#fbe4e4' : '#fff' }}>
                        {Object.entries(RESULT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </select>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <p className="small muted mt">Thực hiện từng thao tác trên hệ thống rồi ghi kết quả – bảng này dùng làm phụ lục kiểm thử trong báo cáo thực tập.</p>
        </div>
      )}
    </>
  )
}

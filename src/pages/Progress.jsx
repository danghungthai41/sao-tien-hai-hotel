// Trang tổng hợp tiến độ thực tập
import { Link } from 'react-router-dom'
import { CheckCircle2, ArrowRight } from 'lucide-react'
import { PublicNav, PublicFooter } from '../components/PublicLayout'
import { STUDENT, WEEKS } from '../data/project'
import { addDays, fmtDate } from '../utils/format'

export default function Progress() {
  return (
    <>
      <PublicNav />
      <div className="container section">
        <div className="card mb" style={{ background: 'linear-gradient(120deg,#0b3954,#087e8b)', color: '#fff' }}>
          <div className="eyebrow" style={{ color: '#ffe2bd' }}>Đồ án thực tập tại doanh nghiệp</div>
          <h1 className="serif" style={{ fontSize: 30 }}>{STUDENT.topic}</h1>
          <div className="grid g4 mt small">
            <div><div style={{ opacity: .7 }}>Sinh viên</div><b>{STUDENT.name}</b></div>
            <div><div style={{ opacity: .7 }}>MSSV · Lớp</div><b>{STUDENT.mssv} · {STUDENT.className}</b></div>
            <div><div style={{ opacity: .7 }}>Giảng viên hướng dẫn</div><b>{STUDENT.advisor}</b></div>
            <div><div style={{ opacity: .7 }}>Đơn vị thực tập</div><b>{STUDENT.company}</b></div>
          </div>
        </div>

        <h2 className="serif" style={{ color: 'var(--navy)' }}>Kế hoạch & kết quả {WEEKS.length} tuần</h2>
        <p className="muted">Mỗi tuần hoàn thành một phân hệ giúp khách sạn vận hành tốt hơn. Bấm “Xem chức năng” để mở đúng module trong hệ thống (khu quản trị cần đăng nhập – tài khoản demo <b>admin / admin123</b>).</p>
        <div className="grid g2">
          {WEEKS.map((w) => {
            const from = addDays(STUDENT.startDate, (w.week - 1) * 7)
            return (
              <div className="card" key={w.week}>
                <div className="row between">
                  <span className="badge week">Tuần {w.week}</span>
                  <span className="small muted">{fmtDate(from)} – {fmtDate(addDays(from, 6))}</span>
                </div>
                <h3 className="mt" style={{ marginTop: 10 }}>{w.title}</h3>
                <div className="small muted mb">{w.goal}</div>
                <ul className="small" style={{ paddingLeft: 0, listStyle: 'none', margin: 0 }}>
                  {w.tasks.map((t) => (
                    <li key={t} className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap', marginBottom: 4 }}>
                      <CheckCircle2 size={16} color="var(--ok)" style={{ flex: 'none', marginTop: 2 }} /> {t}
                    </li>
                  ))}
                </ul>
                <div className="row between mt">
                  <span className="small"><b>Sản phẩm:</b> {w.output}</span>
                  <Link to={w.path} className="btn sm">Xem chức năng <ArrowRight size={14} /></Link>
                </div>
              </div>
            )
          })}
        </div>
      </div>
      <PublicFooter />
    </>
  )
}

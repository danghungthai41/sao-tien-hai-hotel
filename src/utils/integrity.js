// =============================================================
// TUẦN 10 – Tự kiểm tra tính toàn vẹn dữ liệu của hệ thống
// Mỗi kiểm tra trả về { name, ok, level, details[] }
// =============================================================
import { overlap } from './format'

const ACTIVE = ['pending', 'confirmed', 'checked_in']

export function runIntegrityChecks(db) {
  const results = []
  const add = (name, issues, level = 'error') => results.push({ name, ok: issues.length === 0, level, details: issues.slice(0, 10), count: issues.length })

  // 1. Không trùng lịch phòng
  const clashes = []
  const act = db.bookings.filter((b) => ACTIVE.includes(b.status))
  act.forEach((a, i) => act.slice(i + 1).forEach((b) => {
    if (a.roomId === b.roomId && overlap(a.checkIn, a.checkOut, b.checkIn, b.checkOut)) clashes.push(`Phòng ${a.roomId}: ${a.code} trùng ${b.code}`)
  }))
  add('Không có hai đặt phòng hiệu lực trùng phòng, trùng ngày', clashes)

  // 2. Trạng thái phòng khớp với khách đang ở
  const mism = []
  db.rooms.forEach((r) => {
    const n = db.bookings.filter((b) => b.roomId === r.id && b.status === 'checked_in').length
    if (r.status === 'occupied' && n !== 1) mism.push(`Phòng ${r.id} báo “Có khách” nhưng có ${n} khách đang ở`)
    if (r.status !== 'occupied' && n > 0) mism.push(`Phòng ${r.id} có khách đang ở nhưng trạng thái là “${r.status}”`)
  })
  add('Trạng thái phòng khớp với danh sách khách đang ở', mism)

  // 3. Tham chiếu hợp lệ
  const refs = []
  db.bookings.forEach((b) => {
    if (!db.guests.some((g) => g.id === b.guestId)) refs.push(`${b.code}: không tìm thấy khách ${b.guestId}`)
    if (!db.rooms.some((r) => r.id === b.roomId) && ACTIVE.includes(b.status)) refs.push(`${b.code}: phòng ${b.roomId} không tồn tại`)
  })
  db.serviceOrders.forEach((o) => { if (!db.bookings.some((b) => b.id === o.bookingId)) refs.push(`Dịch vụ ${o.id}: đặt phòng không tồn tại`) })
  add('Mọi đặt phòng, dịch vụ tham chiếu đúng khách và phòng', refs)

  // 4. Ngày hợp lệ
  add('Ngày trả phòng luôn sau ngày nhận phòng', db.bookings.filter((b) => b.checkOut <= b.checkIn).map((b) => `${b.code}: ${b.checkIn} → ${b.checkOut}`))

  // 5. Hóa đơn cộng đúng
  add('Hóa đơn: Tổng = Tiền phòng + Dịch vụ − Giảm giá',
    db.invoices.filter((i) => Math.abs(i.roomCharge + i.serviceCharge - (i.discount || 0) - i.total) > 1).map((i) => `${i.id}: lệch ${i.roomCharge + i.serviceCharge - (i.discount || 0) - i.total}đ`))

  // 6. Mỗi đặt phòng chỉ một hóa đơn
  const seen = {}
  const dup = []
  db.invoices.forEach((i) => { if (seen[i.bookingId]) dup.push(`Đặt phòng ${i.bookingId} có nhiều hóa đơn`); seen[i.bookingId] = 1 })
  add('Mỗi lượt lưu trú chỉ có một hóa đơn', dup)

  // 7. Khách đang ở có CCCD (khai báo lưu trú)
  add('Khách đang lưu trú đã có CCCD/hộ chiếu',
    db.bookings.filter((b) => b.status === 'checked_in' && !db.guests.find((g) => g.id === b.guestId)?.idNumber).map((b) => `${b.code} – phòng ${b.roomId}`), 'warning')

  // 8. Phòng bảo trì có công việc đang xử lý
  add('Phòng bảo trì đều có phiếu công việc chưa hoàn thành',
    db.rooms.filter((r) => r.status === 'maintenance' && !db.tasks.some((t) => t.roomId === r.id && t.type === 'maintenance' && t.status !== 'done')).map((r) => `Phòng ${r.id}`), 'warning')

  return results
}

// Kịch bản kiểm thử thủ công dùng cho báo cáo (Tuần 10)
export const TEST_CASES = [
  { id: 'TC01', module: 'T1 – Website', step: 'Mở trang chủ, chọn ngày, bấm “Kiểm tra phòng trống”', expect: 'Chuyển sang trang đặt phòng với đúng ngày đã chọn' },
  { id: 'TC02', module: 'T2 – Phòng', step: 'Thêm phòng 701 loại VIP Suite', expect: 'Phòng xuất hiện trên sơ đồ tầng 7, trạng thái Trống' },
  { id: 'TC03', module: 'T2 – Phòng', step: 'Thêm phòng trùng số đã có', expect: 'Báo lỗi “Số phòng đã tồn tại”' },
  { id: 'TC04', module: 'T3 – Đặt phòng', step: 'Khách đặt online, nhập SĐT sai định dạng', expect: 'Báo lỗi số điện thoại không hợp lệ' },
  { id: 'TC05', module: 'T3 – Đặt phòng', step: 'Đặt hết phòng của một hạng rồi đặt thêm cùng ngày', expect: 'Hạng phòng hiện “Hết”, không cho đặt' },
  { id: 'TC06', module: 'T3 – Đặt phòng', step: 'Sửa đặt phòng sang phòng đã có khách cùng ngày', expect: 'Phòng bận bị khóa, báo trùng lịch' },
  { id: 'TC07', module: 'T3 – Đặt phòng', step: 'Tra cứu bằng mã đặt phòng + SĐT, bấm Hủy', expect: 'Trạng thái chuyển “Đã hủy”, phòng được giải phóng' },
  { id: 'TC08', module: 'T4 – Lễ tân', step: 'Check-in khi bỏ trống CCCD', expect: 'Không cho check-in, yêu cầu nhập CCCD' },
  { id: 'TC09', module: 'T4 – Lễ tân', step: 'Check-out khách đang ở', expect: 'Tạo hóa đơn, phòng chuyển “Đang dọn”, sinh việc dọn phòng' },
  { id: 'TC10', module: 'T5 – Dịch vụ', step: 'Thêm 2 set hải sản cho phòng đang ở rồi check-out', expect: 'Hóa đơn có dòng dịch vụ, tổng tiền cộng đúng' },
  { id: 'TC11', module: 'T6 – Buồng phòng', step: 'Bấm “Hoàn thành” việc dọn phòng', expect: 'Phòng chuyển về “Trống”' },
  { id: 'TC12', module: 'T6 – Buồng phòng', step: 'Báo hỏng điều hòa cho phòng trống', expect: 'Phòng chuyển “Bảo trì”, không bán được' },
  { id: 'TC13', module: 'T7 – Phân quyền', step: 'Đăng nhập buongphong, mở /admin/reports', expect: 'Thông báo không có quyền truy cập' },
  { id: 'TC14', module: 'T7 – Phân quyền', step: 'Khóa tài khoản letan2 rồi đăng nhập bằng tài khoản đó', expect: 'Không đăng nhập được' },
  { id: 'TC15', module: 'T8 – Báo cáo', step: 'Đổi khoảng 7/30/60 ngày', expect: 'Biểu đồ và chỉ số cập nhật theo khoảng thời gian' },
  { id: 'TC16', module: 'T9 – Giá', step: 'Đặt phòng đêm thứ Sáu trong mùa hè', expect: 'Giá đêm đó cộng % mùa hè + % cuối tuần' },
  { id: 'TC17', module: 'T9 – Khuyến mãi', step: 'Nhập mã HAITIEN10 khi chỉ ở 1 đêm', expect: 'Báo “chỉ áp dụng khi ở từ 2 đêm”' },
  { id: 'TC18', module: 'T10 – Sao lưu', step: 'Tải bản sao lưu, khôi phục dữ liệu mẫu, rồi nhập lại file', expect: 'Dữ liệu trở về đúng như lúc sao lưu' },
]

// =============================================================
// DỮ LIỆU MẪU – Khách sạn Sao Hải Tiến
// Ghi chú: số phòng, giá phòng, dịch vụ là dữ liệu MINH HỌA để
// demo hệ thống. Khi làm thực tế, cập nhật theo số liệu khách sạn
// cung cấp (Tuần 1 – khảo sát).
// Ngày tháng được sinh tương đối theo ngày hiện tại để bản demo
// lúc nào cũng có dữ liệu "hôm nay".
// =============================================================
import { addDays, today, nights } from '../utils/format'

export const HOTEL = {
  name: 'Khách sạn Sao Hải Tiến',
  slogan: 'Nghỉ dưỡng bên bờ biển Hải Tiến',
  address: 'Khu du lịch sinh thái biển Hải Tiến, Hoằng Hóa, Thanh Hóa',
  phone: '0237 xxx xxxx',
  hotline: '09xx xxx xxx',
  email: 'saohaitienhotel@gmail.com',
  checkInTime: '14:00',
  checkOutTime: '12:00',
  mapLat: 19.8419392,
  mapLng: 105.9344602,
}

export const ROOM_TYPES = [
  {
    id: 'STD', name: 'Standard Double', price: 450000, capacity: 2, area: 20, beds: '1 giường đôi',
    view: 'Hướng phố', color: '#64b5c9',
    amenities: ['Điều hòa', 'Wifi miễn phí', 'TV', 'Nóng lạnh', 'Nước uống miễn phí'],
    description: 'Phòng tiêu chuẩn ấm cúng, phù hợp cho cặp đôi hoặc khách công tác.',
  },
  {
    id: 'DLX', name: 'Deluxe Twin', price: 550000, capacity: 2, area: 24, beds: '2 giường đơn',
    view: 'Hướng phố', color: '#4f9fd1',
    amenities: ['Điều hòa', 'Wifi miễn phí', 'TV', 'Tủ lạnh mini', 'Ban công'],
    description: 'Hai giường đơn rộng rãi, có ban công thoáng mát.',
  },
  {
    id: 'SUP', name: 'Superior Sea View', price: 650000, capacity: 2, area: 26, beds: '1 giường đôi lớn',
    view: 'Hướng biển', color: '#1f7fa8',
    amenities: ['Điều hòa', 'Wifi miễn phí', 'Smart TV', 'Tủ lạnh mini', 'Ban công view biển'],
    description: 'Ngắm bình minh trên biển Hải Tiến ngay từ ban công phòng.',
  },
  {
    id: 'FAM', name: 'Family Room', price: 900000, capacity: 4, area: 35, beds: '2 giường đôi',
    view: 'Hướng biển', color: '#e0a458',
    amenities: ['Điều hòa', 'Wifi miễn phí', 'Smart TV', 'Tủ lạnh', 'Ban công', 'Sofa'],
    description: 'Không gian rộng cho gia đình 4 người, hai giường đôi lớn.',
  },
  {
    id: 'VIP', name: 'VIP Suite', price: 1200000, capacity: 3, area: 45, beds: '1 giường King + sofa bed',
    view: 'Toàn cảnh biển', color: '#c96f53',
    amenities: ['Điều hòa', 'Wifi miễn phí', 'Smart TV 55"', 'Bồn tắm', 'Phòng khách riêng', 'Minibar'],
    description: 'Hạng phòng cao cấp nhất, view toàn cảnh biển, có phòng khách riêng.',
  },
]

// Sơ đồ loại phòng theo tầng (tầng 2 → 6, mỗi tầng 6 phòng)
const FLOOR_LAYOUT = {
  2: ['STD', 'STD', 'STD', 'STD', 'FAM', 'FAM'],
  3: ['STD', 'STD', 'DLX', 'DLX', 'SUP', 'SUP'],
  4: ['DLX', 'DLX', 'SUP', 'SUP', 'FAM', 'FAM'],
  5: ['DLX', 'DLX', 'SUP', 'SUP', 'SUP', 'SUP'],
  6: ['VIP', 'VIP', 'SUP', 'SUP', 'FAM', 'FAM'],
}

export const SERVICES = [
  { id: 'SV01', name: 'Bữa sáng buffet', category: 'Ăn uống', price: 80000, unit: 'suất' },
  { id: 'SV02', name: 'Set hải sản Hải Tiến', category: 'Ăn uống', price: 450000, unit: 'set' },
  { id: 'SV03', name: 'Tiệc BBQ ngoài trời', category: 'Ăn uống', price: 250000, unit: 'người' },
  { id: 'SV04', name: 'Nước ngọt / bia minibar', category: 'Minibar', price: 20000, unit: 'lon' },
  { id: 'SV05', name: 'Mì ly / snack minibar', category: 'Minibar', price: 15000, unit: 'gói' },
  { id: 'SV06', name: 'Giặt ủi', category: 'Giặt là', price: 30000, unit: 'kg' },
  { id: 'SV07', name: 'Thuê xe đạp', category: 'Di chuyển', price: 50000, unit: 'ngày' },
  { id: 'SV08', name: 'Thuê xe máy', category: 'Di chuyển', price: 150000, unit: 'ngày' },
  { id: 'SV09', name: 'Xe đưa đón ga/TP Thanh Hóa', category: 'Di chuyển', price: 300000, unit: 'lượt' },
  { id: 'SV10', name: 'Thuê phao / ghế dù bãi biển', category: 'Giải trí', price: 40000, unit: 'bộ' },
  { id: 'SV11', name: 'Karaoke', category: 'Giải trí', price: 200000, unit: 'giờ' },
  { id: 'SV12', name: 'Tour Đền Trạng Quỳnh – Hoằng Hóa', category: 'Tour', price: 350000, unit: 'người' },
  { id: 'SV13', name: 'Phụ thu giường phụ', category: 'Phụ thu', price: 150000, unit: 'đêm' },
  { id: 'SV14', name: 'Phụ thu trả phòng muộn', category: 'Phụ thu', price: 200000, unit: 'lần' },
]

export const STAFF = [
  { id: 'NV01', name: 'Nguyễn Văn Quản', role: 'admin', phone: '0912 000 001', username: 'admin', password: 'admin123', active: true },
  { id: 'NV02', name: 'Lê Thị Hoa', role: 'reception', phone: '0912 000 002', username: 'letan', password: '123456', active: true },
  { id: 'NV03', name: 'Trần Minh Đức', role: 'reception', phone: '0912 000 003', username: 'letan2', password: '123456', active: true },
  { id: 'NV04', name: 'Phạm Thị Lan', role: 'housekeeping', phone: '0912 000 004', username: 'buongphong', password: '123456', active: true },
  { id: 'NV05', name: 'Hoàng Văn Nam', role: 'housekeeping', phone: '0912 000 005', username: 'buongphong2', password: '123456', active: true },
  { id: 'NV06', name: 'Đỗ Văn Kỹ', role: 'housekeeping', phone: '0912 000 006', username: 'kythuat', password: '123456', active: true },
]

// TUẦN 9 – Giá theo mùa (MM-DD, áp dụng cho đêm lưu trú) & mã khuyến mãi
export const SEASONS = [
  { id: 'MUA1', name: 'Tết Dương lịch', from: '12-30', to: '01-02', percent: 20, active: true },
  { id: 'MUA2', name: 'Lễ 30/4 – 1/5', from: '04-28', to: '05-03', percent: 50, active: true },
  { id: 'MUA3', name: 'Hè cao điểm', from: '06-01', to: '08-20', percent: 30, active: true },
  { id: 'MUA4', name: 'Lễ Quốc khánh 2/9', from: '08-30', to: '09-03', percent: 40, active: true },
  { id: 'MUA5', name: 'Mùa thấp điểm (đông)', from: '11-01', to: '12-20', percent: -10, active: true },
]

export const PROMOS = [
  { code: 'HAITIEN10', name: 'Giảm 10% khi ở từ 2 đêm', type: 'percent', value: 10, minNights: 2, maxDiscount: 500000, from: '', to: '', limit: 100, used: 12, active: true },
  { code: 'CHAODONG', name: 'Chào đông – giảm 100.000đ', type: 'amount', value: 100000, minNights: 1, maxDiscount: 0, from: '', to: '', limit: 50, used: 7, active: true },
  { code: 'KHACHQUEN', name: 'Khách quen giảm 15%', type: 'percent', value: 15, minNights: 1, maxDiscount: 1000000, from: '', to: '', limit: 0, used: 3, active: true },
  { code: 'HE2026', name: 'Ưu đãi hè 2026 (đã hết hạn)', type: 'percent', value: 20, minNights: 3, maxDiscount: 0, from: '2026-05-01', to: '2026-08-31', limit: 0, used: 41, active: false },
]

export const DEFAULT_SETTINGS = {
  hotel: HOTEL,
  weekendPercent: 15, // phụ thu đêm thứ Sáu, thứ Bảy
  vatNote: 'Giá đã bao gồm VAT và phí phục vụ',
}

export const ROLES = {
  admin: 'Quản lý',
  reception: 'Lễ tân',
  housekeeping: 'Buồng phòng / Kỹ thuật',
}

const LAST = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Vũ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ', 'Ngô', 'Lương']
const MID = ['Văn', 'Thị', 'Minh', 'Thu', 'Đức', 'Ngọc', 'Quang', 'Thanh', 'Hải', 'Bảo']
const FIRST = ['An', 'Bình', 'Châu', 'Dũng', 'Giang', 'Hà', 'Hùng', 'Khánh', 'Linh', 'Long', 'Mai', 'Nam', 'Phương', 'Quân', 'Sơn', 'Trang', 'Tuấn', 'Yến']
const CITIES = ['Hà Nội', 'Thanh Hóa', 'Nghệ An', 'Ninh Bình', 'Nam Định', 'Hải Phòng', 'Bắc Ninh', 'Hưng Yên', 'Hà Nam', 'TP. Hồ Chí Minh']
const SOURCES = ['website', 'walk-in', 'phone', 'ota']

// Bộ sinh số ngẫu nhiên có seed để dữ liệu mẫu ổn định giữa các lần tải
function rng(seed) {
  let s = seed
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}

export function buildSeed() {
  const r = rng(2410060099 % 233280)
  const pick = (arr) => arr[Math.floor(r() * arr.length)]
  const T = today()

  const rooms = []
  Object.entries(FLOOR_LAYOUT).forEach(([floor, types]) => {
    types.forEach((typeId, i) => {
      rooms.push({ id: `${floor}0${i + 1}`, floor: Number(floor), typeId, status: 'available', note: '' })
    })
  })

  const guests = []
  const newGuest = () => {
    const g = {
      id: 'KH' + String(guests.length + 1).padStart(4, '0'),
      name: `${pick(LAST)} ${pick(MID)} ${pick(FIRST)}`,
      phone: '09' + Math.floor(10000000 + r() * 89999999),
      idNumber: '0' + Math.floor(38000000000 + r() * 999999999),
      nationality: 'Việt Nam',
      address: pick(CITIES),
      createdAt: T,
    }
    guests.push(g)
    return g
  }

  const priceOf = (typeId) => ROOM_TYPES.find((t) => t.id === typeId).price
  const bookings = []
  const serviceOrders = []
  const invoices = []
  let seq = 1

  // Lịch sử 60 ngày trước: mỗi phòng có các lượt ở nối tiếp nhau
  rooms.forEach((room) => {
    let d = addDays(T, -60 + Math.floor(r() * 4))
    while (true) {
      const gap = Math.floor(r() * 4) // số ngày phòng trống
      const ci = addDays(d, gap)
      const len = 1 + Math.floor(r() * 3)
      const co = addDays(ci, len)
      if (co > T) break
      const g = newGuest()
      const id = 'BK' + String(seq++).padStart(5, '0')
      const b = {
        id, code: 'SHT' + (100000 + seq).toString(36).toUpperCase(),
        guestId: g.id, roomId: room.id, typeId: room.typeId,
        checkIn: ci, checkOut: co, adults: 2, children: Math.floor(r() * 2),
        status: 'checked_out', source: pick(SOURCES), deposit: 0, note: '',
        createdAt: addDays(ci, -3) + 'T09:00:00',
      }
      bookings.push(b)
      // dịch vụ đã dùng
      let svTotal = 0
      const nSv = Math.floor(r() * 3)
      for (let k = 0; k < nSv; k++) {
        const sv = pick(SERVICES)
        const qty = 1 + Math.floor(r() * 3)
        serviceOrders.push({ id: 'DV' + id + k, bookingId: id, serviceId: sv.id, qty, price: sv.price, createdAt: ci + 'T19:00:00' })
        svTotal += qty * sv.price
      }
      const roomCharge = priceOf(room.typeId) * nights(ci, co)
      invoices.push({
        id: 'HD' + id.slice(2), bookingId: id, roomCharge, serviceCharge: svTotal, discount: 0,
        total: roomCharge + svTotal, method: pick(['Tiền mặt', 'Chuyển khoản', 'Thẻ']), paidAt: co + 'T11:30:00',
        staffId: pick(['NV02', 'NV03']),
      })
      d = co
    }
  })

  // Khách đang lưu trú (khoảng 45% phòng)
  rooms.forEach((room, idx) => {
    if (r() < 0.45) {
      const ci = addDays(T, -Math.floor(r() * 2))
      const co = addDays(T, 1 + Math.floor(r() * 3))
      const g = newGuest()
      const id = 'BK' + String(seq++).padStart(5, '0')
      bookings.push({
        id, code: 'SHT' + (100000 + seq).toString(36).toUpperCase(), guestId: g.id, roomId: room.id, typeId: room.typeId,
        checkIn: ci, checkOut: co, adults: 2, children: Math.floor(r() * 2), status: 'checked_in',
        source: pick(SOURCES), deposit: 200000, note: '', createdAt: addDays(ci, -2) + 'T10:00:00', checkedInAt: ci + 'T14:10:00',
      })
      room.status = 'occupied'
      if (r() < 0.5) {
        const sv = pick(SERVICES.slice(0, 6))
        serviceOrders.push({ id: 'DV' + id, bookingId: id, serviceId: sv.id, qty: 2, price: sv.price, createdAt: T + 'T08:00:00' })
      }
    } else if (idx % 9 === 4) {
      room.status = 'cleaning'
    }
  })
  const maint = rooms.find((x) => x.status === 'available' && x.floor === 5)
  if (maint) { maint.status = 'maintenance'; maint.note = 'Điều hòa chảy nước' }

  // Đặt phòng sắp tới (đã xác nhận + chờ xác nhận)
  for (let k = 0; k < 14; k++) {
    const freeRooms = rooms.filter((x) => x.status !== 'maintenance')
    const room = pick(freeRooms)
    const ci = addDays(T, k < 4 ? 0 : 1 + Math.floor(r() * 10))
    const co = addDays(ci, 1 + Math.floor(r() * 3))
    const clash = bookings.some(
      (b) => b.roomId === room.id && ['confirmed', 'pending', 'checked_in'].includes(b.status) && ci < b.checkOut && b.checkIn < co,
    )
    if (clash) continue
    const g = newGuest()
    bookings.push({
      id: 'BK' + String(seq++).padStart(5, '0'), code: 'SHT' + (100000 + seq).toString(36).toUpperCase(),
      guestId: g.id, roomId: room.id, typeId: room.typeId, checkIn: ci, checkOut: co, adults: 2, children: 0,
      status: k % 3 === 0 ? 'pending' : 'confirmed', source: pick(SOURCES), deposit: k % 3 === 0 ? 0 : 300000,
      note: k % 4 === 0 ? 'Khách xin phòng tầng cao' : '', createdAt: addDays(T, -1) + 'T15:00:00',
    })
    if (ci === T && room.status === 'available') room.status = 'reserved'
  }

  const tasks = rooms
    .filter((x) => x.status === 'cleaning' || x.status === 'maintenance')
    .map((x, i) => ({
      id: 'CV' + String(i + 1).padStart(3, '0'), roomId: x.id,
      type: x.status === 'maintenance' ? 'maintenance' : 'clean',
      priority: x.status === 'maintenance' ? 'high' : 'normal',
      assigneeId: x.status === 'maintenance' ? 'NV06' : 'NV04',
      status: i % 2 ? 'doing' : 'todo',
      note: x.status === 'maintenance' ? x.note : 'Dọn phòng sau khi khách trả',
      createdAt: T + 'T08:30:00',
    }))

  const shifts = []
  for (let d = 0; d < 7; d++) {
    const day = addDays(T, d)
    shifts.push({ id: `CA${d}a`, staffId: d % 2 ? 'NV02' : 'NV03', date: day, shift: 'Sáng (6h–14h)' })
    shifts.push({ id: `CA${d}b`, staffId: d % 2 ? 'NV03' : 'NV02', date: day, shift: 'Chiều (14h–22h)' })
    shifts.push({ id: `CA${d}c`, staffId: d % 2 ? 'NV04' : 'NV05', date: day, shift: 'Sáng (6h–14h)' })
  }

  const reviews = [
    { id: 'DG1', guestName: 'Nguyễn Thu Hà', rating: 5, comment: 'Phòng sạch, nhìn ra biển rất đẹp, nhân viên thân thiện.', date: addDays(T, -2), reply: 'Cảm ơn chị Hà, hẹn gặp lại chị!' },
    { id: 'DG2', guestName: 'Trần Quang Long', rating: 4, comment: 'Vị trí gần biển, giá hợp lý. Bữa sáng nên thêm món.', date: addDays(T, -5), reply: '' },
    { id: 'DG3', guestName: 'Lê Minh Châu', rating: 5, comment: 'Gia đình mình ở phòng Family rất rộng, các bé thích lắm.', date: addDays(T, -9), reply: '' },
    { id: 'DG4', guestName: 'Phạm Đức Anh', rating: 3, comment: 'Cuối tuần đông, check-in hơi lâu.', date: addDays(T, -12), reply: 'Khách sạn xin lỗi anh, chúng tôi đã bổ sung lễ tân ca cuối tuần.' },
    { id: 'DG5', guestName: 'Vũ Ngọc Mai', rating: 5, comment: 'Đặt phòng online nhanh, nhận mã xác nhận ngay.', date: addDays(T, -15), reply: '' },
  ]

  return {
    roomTypes: ROOM_TYPES, rooms, guests, bookings, services: SERVICES,
    serviceOrders, invoices, tasks, staff: STAFF, shifts, reviews, logs: [],
    seasons: SEASONS, promos: PROMOS, settings: DEFAULT_SETTINGS, testResults: {},
  }
}

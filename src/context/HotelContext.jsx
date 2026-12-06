// =============================================================
// HotelContext – "backend giả lập" của hệ thống
// Toàn bộ dữ liệu lưu trong state React + localStorage trình duyệt.
// Mỗi hàm action tương ứng một nghiệp vụ của khách sạn.
// Khi phát triển tiếp có thể thay bằng gọi REST API (Node/Express,
// Firebase...) mà không phải sửa giao diện.
// =============================================================
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { buildSeed, DEFAULT_SETTINGS, HOTEL } from '../data/seed'
import { applyPromo, priceBreakdown, roomCharge as calcRoomCharge } from '../utils/pricing'
import { addDays, bookingCode, overlap, today, uid } from '../utils/format'

const STORAGE_KEY = 'sao-hai-tien-hms-v1'
const AUTH_KEY = 'sao-hai-tien-auth'
const HotelContext = createContext(null)

const ACTIVE = ['pending', 'confirmed', 'checked_in']

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      // Bổ sung các bảng mới (Tuần 9–10) cho dữ liệu đã lưu từ phiên bản cũ
      const saved = JSON.parse(raw)
      const seed = buildSeed()
      for (const k of ['seasons', 'promos', 'settings', 'testResults']) if (saved[k] === undefined) saved[k] = seed[k]
      return saved
    }
  } catch { /* bỏ qua */ }
  return buildSeed()
}

export function HotelProvider({ children }) {
  const [db, setDb] = useState(load)
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem(AUTH_KEY)) } catch { return null }
  })
  const [toast, setToast] = useState(null)
  const [dialog, setDialog] = useState(null)

  // Hộp thoại xác nhận / nhập liệu trong ứng dụng (thay window.confirm / prompt)
  const ask = (message, { input = null, okText = 'Đồng ý', danger = false } = {}) =>
    new Promise((resolve) => setDialog({ message, input, okText, danger, resolve }))
  const closeDialog = (value) => { dialog?.resolve(value); setDialog(null) }

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)) } catch { /* bỏ qua */ }
  }, [db])
  useEffect(() => {
    try { localStorage.setItem(AUTH_KEY, JSON.stringify(user)) } catch { /* bỏ qua */ }
  }, [user])

  const notify = (msg, type = 'success') => {
    setToast({ msg, type, id: Date.now() })
    setTimeout(() => setToast(null), 3000)
  }

  // ---- Helpers truy vấn -------------------------------------
  const helpers = useMemo(() => {
    const roomType = (id) => db.roomTypes.find((t) => t.id === id)
    const room = (id) => db.rooms.find((r) => r.id === id)
    const guest = (id) => db.guests.find((g) => g.id === id)
    const staffById = (id) => db.staff.find((s) => s.id === id)
    const service = (id) => db.services.find((s) => s.id === id)
    const isRoomFree = (roomId, ci, co, ignoreBookingId) =>
      room(roomId)?.status !== 'maintenance' &&
      !db.bookings.some(
        (b) => b.roomId === roomId && b.id !== ignoreBookingId && ACTIVE.includes(b.status) && overlap(ci, co, b.checkIn, b.checkOut),
      )
    const freeRooms = (ci, co, typeId) =>
      db.rooms.filter((r) => (!typeId || r.typeId === typeId) && isRoomFree(r.id, ci, co))
    const ordersOf = (bookingId) => db.serviceOrders.filter((o) => o.bookingId === bookingId)
    // Tiền phòng tính theo giá từng đêm (mùa + cuối tuần – Tuần 9), trừ khuyến mãi đã áp
    const bill = (b) => {
      const roomCharge = calcRoomCharge(db, b.typeId, b.checkIn, b.checkOut)
      const serviceCharge = ordersOf(b.id).reduce((s, o) => s + o.qty * o.price, 0)
      const promoDiscount = Math.min(b.promoDiscount || 0, roomCharge)
      return { roomCharge, serviceCharge, promoDiscount, total: roomCharge + serviceCharge - promoDiscount, deposit: b.deposit || 0 }
    }
    const quote = (typeId, ci, co, code) => {
      const nightsList = priceBreakdown(db, typeId, ci, co)
      const subtotal = nightsList.reduce((s, x) => s + x.price, 0)
      const p = applyPromo(db, code, { checkIn: ci, checkOut: co, subtotal, today: today() })
      return { nightsList, subtotal, discount: p.discount || 0, promo: p.promo, promoError: p.error, total: subtotal - (p.discount || 0) }
    }
    const invoiceOf = (bookingId) => db.invoices.find((i) => i.bookingId === bookingId)
    return { roomType, room, guest, staffById, service, isRoomFree, freeRooms, ordersOf, bill, quote, invoiceOf }
  }, [db])

  const log = (d, text) => ({
    ...d,
    logs: [{ id: uid('L'), text, at: new Date().toISOString(), by: user?.name || 'Khách (website)' }, ...(d.logs || [])].slice(0, 200),
  })

  const update = (fn, logText) => setDb((d) => { const n = fn(d); return logText ? log(n, logText) : n })

  // ---- Tuần 2: Phòng & loại phòng ---------------------------
  const saveRoomType = (t) => update((d) => ({
    ...d,
    roomTypes: d.roomTypes.some((x) => x.id === t.id) ? d.roomTypes.map((x) => (x.id === t.id ? t : x)) : [...d.roomTypes, t],
  }), `Cập nhật loại phòng ${t.name}`)

  const saveRoom = (r) => update((d) => ({
    ...d,
    rooms: d.rooms.some((x) => x.id === r.id) ? d.rooms.map((x) => (x.id === r.id ? { ...x, ...r } : x)) : [...d.rooms, r].sort((a, b) => a.id.localeCompare(b.id)),
  }), `Cập nhật phòng ${r.id}`)

  const deleteRoom = (id) => update((d) => ({ ...d, rooms: d.rooms.filter((x) => x.id !== id) }), `Xóa phòng ${id}`)

  const setRoomStatus = (id, status, note = '') =>
    update((d) => ({ ...d, rooms: d.rooms.map((x) => (x.id === id ? { ...x, status, note } : x)) }), `Phòng ${id} → ${status}`)

  // ---- Khách hàng -------------------------------------------
  const upsertGuest = (d, info) => {
    const exist = d.guests.find((g) => g.phone && g.phone === info.phone)
    if (exist) {
      const merged = { ...exist, ...Object.fromEntries(Object.entries(info).filter(([, v]) => v)) }
      return [{ ...d, guests: d.guests.map((g) => (g.id === exist.id ? merged : g)) }, merged]
    }
    const g = { id: 'KH' + String(d.guests.length + 1).padStart(4, '0'), nationality: 'Việt Nam', createdAt: today(), ...info }
    return [{ ...d, guests: [...d.guests, g] }, g]
  }
  const saveGuest = (g) => update((d) => ({ ...d, guests: d.guests.map((x) => (x.id === g.id ? g : x)) }), `Cập nhật khách ${g.name}`)

  // ---- Tuần 3: Đặt phòng ------------------------------------
  /** Tạo đặt phòng. Trả về booking hoặc null nếu hết phòng */
  const createBooking = ({ guest: gInfo, typeId, roomId, checkIn, checkOut, adults = 2, children = 0, source = 'website', note = '', status = 'pending', deposit = 0, promoCode = '' }) => {
    const assigned = roomId || helpers.freeRooms(checkIn, checkOut, typeId)[0]?.id
    if (!assigned || !helpers.isRoomFree(assigned, checkIn, checkOut)) return null
    const id = uid('BK')
    const realType = typeId || helpers.room(assigned).typeId
    const q = helpers.quote(realType, checkIn, checkOut, promoCode)
    const booking = {
      id, code: bookingCode(), guestId: null, roomId: assigned, typeId: realType,
      checkIn, checkOut, adults: Number(adults), children: Number(children), status, source, deposit: Number(deposit) || 0, note,
      promoCode: q.promo ? q.promo.code : '', promoDiscount: q.promo ? q.discount : 0,
      createdAt: new Date().toISOString(),
    }
    update((d) => {
      const [d2, g] = upsertGuest(d, gInfo)
      booking.guestId = g.id
      let rooms = d2.rooms
      if (status === 'checked_in') {
        booking.checkedInAt = new Date().toISOString()
        rooms = rooms.map((r) => (r.id === assigned ? { ...r, status: 'occupied' } : r))
      } else if (checkIn === today()) {
        rooms = rooms.map((r) => (r.id === assigned && r.status === 'available' ? { ...r, status: 'reserved' } : r))
      }
      const promos = booking.promoCode ? d2.promos.map((p) => (p.code === booking.promoCode ? { ...p, used: (p.used || 0) + 1 } : p)) : d2.promos
      return { ...d2, rooms, promos, bookings: [...d2.bookings, booking] }
    }, `Tạo đặt phòng ${booking.code} – phòng ${assigned} (${source})`)
    return booking
  }

  const updateBooking = (id, patch) => update((d) => ({
    ...d, bookings: d.bookings.map((b) => (b.id === id ? { ...b, ...patch } : b)),
  }), `Cập nhật đặt phòng ${id}`)

  const confirmBooking = (id) => updateBooking(id, { status: 'confirmed' })

  const cancelBooking = (id, reason = '') => update((d) => {
    const b = d.bookings.find((x) => x.id === id)
    return {
      ...d,
      bookings: d.bookings.map((x) => (x.id === id ? { ...x, status: 'cancelled', cancelReason: reason } : x)),
      rooms: d.rooms.map((r) => (r.id === b?.roomId && r.status === 'reserved' ? { ...r, status: 'available' } : r)),
    }
  }, `Hủy đặt phòng ${id}`)

  // ---- Tuần 4: Check-in / Check-out -------------------------
  const checkIn = (bookingId, guestPatch) => update((d) => {
    const b = d.bookings.find((x) => x.id === bookingId)
    return {
      ...d,
      guests: guestPatch ? d.guests.map((g) => (g.id === b.guestId ? { ...g, ...guestPatch } : g)) : d.guests,
      bookings: d.bookings.map((x) => (x.id === bookingId ? { ...x, status: 'checked_in', checkedInAt: new Date().toISOString() } : x)),
      rooms: d.rooms.map((r) => (r.id === b.roomId ? { ...r, status: 'occupied' } : r)),
    }
  }, `Check-in đặt phòng ${bookingId}`)

  const changeRoom = (bookingId, newRoomId) => update((d) => {
    const b = d.bookings.find((x) => x.id === bookingId)
    const nr = d.rooms.find((r) => r.id === newRoomId)
    return {
      ...d,
      bookings: d.bookings.map((x) => (x.id === bookingId ? { ...x, roomId: newRoomId, typeId: nr.typeId } : x)),
      rooms: d.rooms.map((r) => {
        if (r.id === b.roomId && b.status === 'checked_in') return { ...r, status: 'cleaning' }
        if (r.id === newRoomId && b.status === 'checked_in') return { ...r, status: 'occupied' }
        return r
      }),
    }
  }, `Đổi phòng cho ${bookingId} → ${newRoomId}`)

  const checkOut = (bookingId, { discount = 0, method = 'Tiền mặt' }) => {
    const b = db.bookings.find((x) => x.id === bookingId)
    // Tính tiền đến ngày trả thực tế (tối thiểu 1 đêm)
    const outDate = today() > b.checkIn ? today() : addDays(b.checkIn, 1)
    const bb = helpers.bill({ ...b, checkOut: outDate })
    const invoice = {
      id: 'HD' + uid(), bookingId, roomCharge: bb.roomCharge, serviceCharge: bb.serviceCharge,
      discount: (Number(discount) || 0) + bb.promoDiscount, promoCode: b.promoCode || '', deposit: b.deposit || 0,
      total: bb.total - (Number(discount) || 0),
      method, paidAt: new Date().toISOString(), staffId: user?.id,
    }
    update((d) => ({
      ...d,
      invoices: [...d.invoices, invoice],
      bookings: d.bookings.map((x) => (x.id === bookingId ? { ...x, status: 'checked_out', checkOut: outDate, checkedOutAt: invoice.paidAt } : x)),
      rooms: d.rooms.map((r) => (r.id === b.roomId ? { ...r, status: 'cleaning' } : r)),
      // Tự động sinh công việc dọn phòng cho bộ phận buồng phòng (Tuần 6)
      tasks: [...d.tasks, {
        id: uid('CV'), roomId: b.roomId, type: 'clean', priority: 'high', assigneeId: '', status: 'todo',
        note: 'Dọn phòng sau check-out', createdAt: new Date().toISOString(),
      }],
    }), `Check-out ${b.code}, thu ${invoice.total}`)
    return invoice
  }

  // ---- Tuần 5: Dịch vụ --------------------------------------
  const saveService = (s) => update((d) => ({
    ...d, services: d.services.some((x) => x.id === s.id) ? d.services.map((x) => (x.id === s.id ? s : x)) : [...d.services, s],
  }), `Cập nhật dịch vụ ${s.name}`)
  const deleteService = (id) => update((d) => ({ ...d, services: d.services.filter((s) => s.id !== id) }), `Xóa dịch vụ ${id}`)
  const addServiceOrder = (bookingId, serviceId, qty) => update((d) => {
    const s = d.services.find((x) => x.id === serviceId)
    return { ...d, serviceOrders: [...d.serviceOrders, { id: uid('DV'), bookingId, serviceId, qty: Number(qty), price: s.price, createdAt: new Date().toISOString() }] }
  }, `Thêm dịch vụ ${serviceId} cho ${bookingId}`)
  const removeServiceOrder = (id) => update((d) => ({ ...d, serviceOrders: d.serviceOrders.filter((o) => o.id !== id) }))

  // ---- Tuần 6: Buồng phòng & bảo trì ------------------------
  const saveTask = (t) => update((d) => {
    const exists = d.tasks.some((x) => x.id === t.id)
    const task = exists ? t : { ...t, id: uid('CV'), createdAt: new Date().toISOString() }
    let rooms = d.rooms
    if (!exists && task.type === 'maintenance') rooms = rooms.map((r) => (r.id === task.roomId && r.status !== 'occupied' ? { ...r, status: 'maintenance', note: task.note } : r))
    return { ...d, rooms, tasks: exists ? d.tasks.map((x) => (x.id === t.id ? t : x)) : [...d.tasks, task] }
  }, `Lưu công việc phòng ${t.roomId}`)

  const moveTask = (id, status) => update((d) => {
    const t = d.tasks.find((x) => x.id === id)
    let rooms = d.rooms
    if (status === 'done') {
      // Hoàn thành dọn / sửa → phòng sẵn sàng (nếu không có khách đang ở)
      rooms = rooms.map((r) => (r.id === t.roomId && ['cleaning', 'maintenance'].includes(r.status) ? { ...r, status: 'available', note: '' } : r))
    } else if (status === 'doing' && t.type === 'clean') {
      rooms = rooms.map((r) => (r.id === t.roomId && r.status === 'available' ? { ...r, status: 'cleaning' } : r))
    }
    return { ...d, rooms, tasks: d.tasks.map((x) => (x.id === id ? { ...x, status, doneAt: status === 'done' ? new Date().toISOString() : x.doneAt, assigneeId: x.assigneeId || user?.id || '' } : x)) }
  }, `Công việc ${id} → ${status}`)
  const deleteTask = (id) => update((d) => ({ ...d, tasks: d.tasks.filter((t) => t.id !== id) }))

  // ---- Tuần 7: Nhân sự, phân quyền --------------------------
  const login = (username, password) => {
    const s = db.staff.find((x) => x.username === username && x.password === password && x.active)
    if (s) { setUser({ id: s.id, name: s.name, role: s.role, username: s.username }); setDb((d) => log(d, `${s.name} đăng nhập`)) }
    return s
  }
  const logout = () => setUser(null)
  const saveStaff = (s) => update((d) => ({
    ...d, staff: d.staff.some((x) => x.id === s.id) ? d.staff.map((x) => (x.id === s.id ? s : x)) : [...d.staff, { ...s, id: 'NV' + String(d.staff.length + 1).padStart(2, '0') }],
  }), `Cập nhật nhân viên ${s.name}`)
  const saveShift = (s) => update((d) => ({ ...d, shifts: [...d.shifts, { ...s, id: uid('CA') }] }), 'Phân ca làm việc')
  const deleteShift = (id) => update((d) => ({ ...d, shifts: d.shifts.filter((s) => s.id !== id) }))

  // ---- Tuần 8: Đánh giá -------------------------------------
  const addReview = (rv) => update((d) => ({ ...d, reviews: [{ ...rv, id: uid('DG'), date: today(), reply: '' }, ...d.reviews] }), 'Khách gửi đánh giá')
  const replyReview = (id, reply) => update((d) => ({ ...d, reviews: d.reviews.map((r) => (r.id === id ? { ...r, reply } : r)) }), 'Phản hồi đánh giá')

  // ---- Tuần 9: Giá theo mùa & khuyến mãi -------------------
  const saveSeason = (x) => update((d) => ({
    ...d, seasons: d.seasons.some((s) => s.id === x.id) ? d.seasons.map((s) => (s.id === x.id ? x : s)) : [...d.seasons, { ...x, id: uid('MUA') }],
  }), `Cập nhật mùa giá ${x.name}`)
  const deleteSeason = (id) => update((d) => ({ ...d, seasons: d.seasons.filter((s) => s.id !== id) }), 'Xóa mùa giá')
  const savePromo = (x, isNew) => update((d) => ({
    ...d, promos: isNew ? [...d.promos, { ...x, used: 0 }] : d.promos.map((p) => (p.code === x.code ? x : p)),
  }), `Cập nhật mã khuyến mãi ${x.code}`)
  const deletePromo = (code) => update((d) => ({ ...d, promos: d.promos.filter((p) => p.code !== code) }), `Xóa mã ${code}`)

  // ---- Tuần 10: Cài đặt, sao lưu, kiểm thử ------------------
  const saveSettings = (patch) => update((d) => ({ ...d, settings: { ...d.settings, ...patch } }), 'Cập nhật cài đặt hệ thống')
  const importData = (data) => {
    const required = ['rooms', 'roomTypes', 'bookings', 'guests', 'invoices']
    if (!data || required.some((k) => !Array.isArray(data[k]))) return false
    const seed = buildSeed()
    setDb(log({ ...seed, ...data }, 'Khôi phục dữ liệu từ file sao lưu'))
    return true
  }
  const setTestResult = (id, result) => update((d) => ({ ...d, testResults: { ...d.testResults, [id]: result } }))

  const resetData = () => { setDb(buildSeed()); notify('Đã khôi phục dữ liệu mẫu') }

  const value = {
    db, user, toast, notify, dialog, ask, closeDialog, ...helpers,
    hotel: { ...HOTEL, ...(db.settings || DEFAULT_SETTINGS).hotel },
    saveSeason, deleteSeason, savePromo, deletePromo, saveSettings, importData, setTestResult,
    saveRoomType, saveRoom, deleteRoom, setRoomStatus,
    saveGuest, createBooking, updateBooking, confirmBooking, cancelBooking,
    checkIn, checkOut, changeRoom,
    saveService, deleteService, addServiceOrder, removeServiceOrder,
    saveTask, moveTask, deleteTask,
    login, logout, saveStaff, saveShift, deleteShift,
    addReview, replyReview, resetData,
  }
  return <HotelContext.Provider value={value}>{children}</HotelContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useHotel = () => useContext(HotelContext)

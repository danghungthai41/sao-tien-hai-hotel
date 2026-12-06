// =============================================================
// TUẦN 9 – Tính giá phòng theo mùa, cuối tuần và mã khuyến mãi
// Giá một đêm = giá gốc × (1 + % mùa + % cuối tuần), làm tròn nghìn đồng
// =============================================================
import { addDays, nights } from './format'

/** Kiểm tra ngày (YYYY-MM-DD) có nằm trong mùa (from/to dạng MM-DD) không, hỗ trợ mùa vắt qua năm mới */
export const inSeason = (iso, season) => {
  const md = iso.slice(5, 10)
  return season.from <= season.to ? md >= season.from && md <= season.to : md >= season.from || md <= season.to
}

/** Thứ Sáu (5) và thứ Bảy (6) được tính là đêm cuối tuần */
export const isWeekendNight = (iso) => [5, 6].includes(new Date(iso + 'T00:00:00').getDay())

/** Giá một đêm và các khoản điều chỉnh áp dụng */
export function nightPrice(db, typeId, iso) {
  const base = db.roomTypes.find((t) => t.id === typeId)?.price || 0
  const rules = []
  const season = (db.seasons || []).find((s) => s.active && inSeason(iso, s))
  if (season) rules.push({ label: season.name, percent: Number(season.percent) })
  const wk = Number(db.settings?.weekendPercent) || 0
  if (wk && isWeekendNight(iso)) rules.push({ label: 'Cuối tuần', percent: wk })
  const percent = rules.reduce((s, r) => s + r.percent, 0)
  const price = Math.max(0, Math.round((base * (1 + percent / 100)) / 1000) * 1000)
  return { date: iso, base, price, percent, rules }
}

/** Danh sách giá từng đêm từ ngày nhận đến trước ngày trả */
export function priceBreakdown(db, typeId, checkIn, checkOut) {
  const n = nights(checkIn, checkOut)
  return Array.from({ length: n }, (_, i) => nightPrice(db, typeId, addDays(checkIn, i)))
}

export const roomCharge = (db, typeId, checkIn, checkOut) =>
  priceBreakdown(db, typeId, checkIn, checkOut).reduce((s, x) => s + x.price, 0)

/** Kiểm tra mã khuyến mãi; trả về { promo, discount } hoặc { error } */
export function applyPromo(db, code, { checkIn, checkOut, subtotal, today }) {
  if (!code) return { discount: 0 }
  const promo = (db.promos || []).find((p) => p.code.toUpperCase() === code.trim().toUpperCase())
  if (!promo) return { error: 'Mã khuyến mãi không tồn tại' }
  if (!promo.active) return { error: 'Mã khuyến mãi đã ngừng áp dụng' }
  if (promo.from && today < promo.from) return { error: 'Mã chưa đến thời gian áp dụng' }
  if (promo.to && today > promo.to) return { error: 'Mã đã hết hạn' }
  if (promo.limit && promo.used >= promo.limit) return { error: 'Mã đã hết lượt sử dụng' }
  const n = nights(checkIn, checkOut)
  if (n < (promo.minNights || 1)) return { error: `Mã chỉ áp dụng khi ở từ ${promo.minNights} đêm` }
  let discount = promo.type === 'percent' ? Math.round((subtotal * promo.value) / 100 / 1000) * 1000 : Number(promo.value)
  if (promo.maxDiscount) discount = Math.min(discount, promo.maxDiscount)
  discount = Math.min(discount, subtotal)
  return { promo, discount }
}

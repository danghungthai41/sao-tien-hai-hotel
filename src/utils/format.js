// Các hàm tiện ích dùng chung

export const money = (n) =>
  (Number(n) || 0).toLocaleString('vi-VN', { maximumFractionDigits: 0 }) + ' ₫'

export const shortMoney = (n) => {
  n = Number(n) || 0
  if (n >= 1e9) return (n / 1e9).toFixed(1).replace('.0', '') + ' tỷ'
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace('.0', '') + ' tr'
  if (n >= 1e3) return Math.round(n / 1e3) + 'k'
  return String(n)
}

const pad = (n) => String(n).padStart(2, '0')

/** Trả về chuỗi YYYY-MM-DD theo giờ địa phương */
export const toISODate = (d = new Date()) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const today = () => toISODate(new Date())

export const addDays = (iso, days) => {
  const d = new Date(iso + 'T00:00:00')
  d.setDate(d.getDate() + days)
  return toISODate(d)
}

export const diffDays = (from, to) => {
  const a = new Date(from + 'T00:00:00')
  const b = new Date(to + 'T00:00:00')
  return Math.round((b - a) / 86400000)
}

export const nights = (checkIn, checkOut) => Math.max(1, diffDays(checkIn, checkOut))

export const fmtDate = (iso) => {
  if (!iso) return ''
  const [y, m, d] = iso.slice(0, 10).split('-')
  return `${d}/${m}/${y}`
}

export const fmtDateTime = (iso) => {
  if (!iso) return ''
  const d = new Date(iso)
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export const uid = (prefix = '') =>
  prefix + Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 5)

export const bookingCode = () =>
  'SHT' + Math.random().toString(36).slice(2, 8).toUpperCase()

/** Hai khoảng [a1,a2) và [b1,b2) có giao nhau không */
export const overlap = (a1, a2, b1, b2) => a1 < b2 && b1 < a2

export const downloadCSV = (filename, rows) => {
  const csv = rows
    .map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n')
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
  URL.revokeObjectURL(a.href)
}

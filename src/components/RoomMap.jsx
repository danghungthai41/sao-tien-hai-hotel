// Sơ đồ phòng theo tầng – dùng ở Dashboard và Quản lý phòng
import { useHotel } from '../context/HotelContext'
import { ROOM_STATUS } from './ui'

const COLORS = { available: 'var(--ok)', occupied: 'var(--info)', reserved: 'var(--warn)', cleaning: '#8a67d1', maintenance: 'var(--bad)' }

export function Legend({ counts }) {
  return (
    <div className="legend">
      {Object.entries(ROOM_STATUS).map(([k, v]) => (
        <span key={k} style={{ '--c': COLORS[k] }}>{v}{counts ? ` (${counts[k] || 0})` : ''}</span>
      ))}
    </div>
  )
}

export default function RoomMap({ rooms, onClick }) {
  const { db, roomType, guest } = useHotel()
  const floors = [...new Set(rooms.map((r) => r.floor))].sort((a, b) => b - a)
  const currentGuest = (roomId) => {
    const b = db.bookings.find((x) => x.roomId === roomId && x.status === 'checked_in')
    return b ? guest(b.guestId)?.name : null
  }
  return (
    <div>
      {floors.map((f) => (
        <div className="floor" key={f}>
          <div className="floor-label">Tầng {f}</div>
          <div className="rooms">
            {rooms.filter((r) => r.floor === f).map((r) => {
              const g = r.status === 'occupied' ? currentGuest(r.id) : null
              return (
                <div key={r.id} className={`room-tile ${r.status}`} onClick={() => onClick?.(r)} title={ROOM_STATUS[r.status]}>
                  <div className="no">{r.id}</div>
                  <div className="tp">{roomType(r.typeId)?.name}</div>
                  <div className="gs">{g || (r.status === 'maintenance' ? r.note || 'Bảo trì' : ROOM_STATUS[r.status])}</div>
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

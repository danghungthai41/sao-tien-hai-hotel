// TUẦN 2 – Quản lý phòng & loại phòng
import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useHotel } from '../../context/HotelContext'
import { PageHead, Badge, Modal, Field, ROOM_STATUS } from '../../components/ui'
import RoomMap, { Legend } from '../../components/RoomMap'
import { money } from '../../utils/format'

export default function Rooms() {
  const { db, user, ask, roomType, saveRoom, deleteRoom, setRoomStatus, saveRoomType, notify, guest } = useHotel()
  const [tab, setTab] = useState('map')
  const [filter, setFilter] = useState({ floor: '', type: '', status: '' })
  const [room, setRoom] = useState(null) // phòng đang xem/sửa
  const [type, setType] = useState(null) // loại phòng đang sửa
  const isAdmin = user.role === 'admin'

  const rooms = db.rooms.filter(
    (r) => (!filter.floor || r.floor === Number(filter.floor)) && (!filter.type || r.typeId === filter.type) && (!filter.status || r.status === filter.status),
  )
  const counts = db.rooms.reduce((a, r) => ({ ...a, [r.status]: (a[r.status] || 0) + 1 }), {})
  const floors = [...new Set(db.rooms.map((r) => r.floor))].sort()

  const submitRoom = () => {
    if (!/^\d{3,4}$/.test(room.id)) return notify('Số phòng gồm 3–4 chữ số', 'error')
    if (room.isNew && db.rooms.some((r) => r.id === room.id)) return notify('Số phòng đã tồn tại', 'error')
    const { isNew, ...data } = room
    saveRoom({ ...data, floor: Number(data.floor) || Number(data.id.slice(0, -2)) })
    notify(isNew ? 'Đã thêm phòng' : 'Đã cập nhật phòng')
    setRoom(null)
  }

  const submitType = () => {
    if (!type.id || !type.name || !type.price) return notify('Nhập đủ mã, tên, giá', 'error')
    const { isNew, ...t } = type // eslint-disable-line no-unused-vars
    saveRoomType({
      ...t, price: Number(type.price), capacity: Number(type.capacity), area: Number(type.area),
      amenities: typeof t.amenities === 'string' ? t.amenities.split(',').map((s) => s.trim()).filter(Boolean) : t.amenities,
    })
    notify('Đã lưu loại phòng')
    setType(null)
  }

  const currentBooking = room && db.bookings.find((b) => b.roomId === room.id && b.status === 'checked_in')

  return (
    <>
      <PageHead week={2} title="Phòng & loại phòng" desc={`${db.rooms.length} phòng · ${db.roomTypes.length} hạng phòng`}>
        {isAdmin && <button className="btn" onClick={() => setRoom({ id: '', floor: '', typeId: db.roomTypes[0].id, status: 'available', note: '', isNew: true })}><Plus size={16} /> Thêm phòng</button>}
      </PageHead>
      <div className="week-note">Tuần 2: số hóa danh mục phòng, theo dõi trạng thái từng phòng theo thời gian thực thay cho bảng ghi tay ở quầy lễ tân.</div>

      <div className="tabs">
        <button className={tab === 'map' ? 'active' : ''} onClick={() => setTab('map')}>Sơ đồ phòng</button>
        <button className={tab === 'list' ? 'active' : ''} onClick={() => setTab('list')}>Danh sách phòng</button>
        <button className={tab === 'types' ? 'active' : ''} onClick={() => setTab('types')}>Loại phòng & giá</button>
      </div>

      {tab !== 'types' && (
        <div className="card mb row">
          <select style={{ width: 'auto' }} value={filter.floor} onChange={(e) => setFilter({ ...filter, floor: e.target.value })}>
            <option value="">Tất cả tầng</option>{floors.map((f) => <option key={f} value={f}>Tầng {f}</option>)}
          </select>
          <select style={{ width: 'auto' }} value={filter.type} onChange={(e) => setFilter({ ...filter, type: e.target.value })}>
            <option value="">Tất cả loại</option>{db.roomTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <select style={{ width: 'auto' }} value={filter.status} onChange={(e) => setFilter({ ...filter, status: e.target.value })}>
            <option value="">Tất cả trạng thái</option>{Object.entries(ROOM_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <div style={{ marginLeft: 'auto' }}><Legend counts={counts} /></div>
        </div>
      )}

      {tab === 'map' && <div className="card"><RoomMap rooms={rooms} onClick={setRoom} /></div>}

      {tab === 'list' && (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Phòng</th><th>Tầng</th><th>Loại</th><th>Giá/đêm</th><th>Trạng thái</th><th>Ghi chú</th><th></th></tr></thead>
            <tbody>
              {rooms.map((r) => (
                <tr key={r.id}>
                  <td className="bold">{r.id}</td><td>{r.floor}</td><td>{roomType(r.typeId)?.name}</td>
                  <td>{money(roomType(r.typeId)?.price)}</td><td><Badge status={r.status} map={ROOM_STATUS} /></td>
                  <td className="small muted">{r.note}</td>
                  <td className="right"><button className="btn ghost sm" onClick={() => setRoom(r)}><Pencil size={14} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'types' && (
        <>
          {isAdmin && <button className="btn mb" onClick={() => setType({ id: '', name: '', price: '', capacity: 2, area: 20, beds: '', view: '', color: '#087e8b', amenities: '', description: '', isNew: true })}><Plus size={16} /> Thêm loại phòng</button>}
          <div className="card table-wrap">
            <table>
              <thead><tr><th>Mã</th><th>Tên</th><th>Giá/đêm</th><th>Sức chứa</th><th>Diện tích</th><th>Giường</th><th>Số phòng</th><th></th></tr></thead>
              <tbody>
                {db.roomTypes.map((t) => (
                  <tr key={t.id}>
                    <td><span className="badge" style={{ background: t.color + '22', color: t.color }}>{t.id}</span></td>
                    <td className="bold">{t.name}<div className="small muted">{t.view}</div></td>
                    <td className="bold">{money(t.price)}</td><td>{t.capacity} người</td><td>{t.area} m²</td><td>{t.beds}</td>
                    <td>{db.rooms.filter((r) => r.typeId === t.id).length}</td>
                    <td className="right">{isAdmin && <button className="btn ghost sm" onClick={() => setType({ ...t, amenities: t.amenities.join(', ') })}><Pencil size={14} /> Sửa</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {room && (
        <Modal
          title={room.isNew ? 'Thêm phòng mới' : `Phòng ${room.id}`}
          onClose={() => setRoom(null)}
          footer={<>
            {!room.isNew && isAdmin && room.status !== 'occupied' && (
              <button className="btn danger" style={{ marginRight: 'auto' }} onClick={() => { ask(`Xóa phòng ${room.id}?`, { danger: true, okText: 'Xóa' }).then((ok) => { if (ok) { deleteRoom(room.id); setRoom(null); notify('Đã xóa phòng') } }) }}><Trash2 size={15} /> Xóa</button>
            )}
            <button className="btn ghost" onClick={() => setRoom(null)}>Đóng</button>
            <button className="btn" onClick={submitRoom}>Lưu</button>
          </>}
        >
          {currentBooking && (
            <div className="week-note">Đang có khách: <b>{guest(currentBooking.guestId)?.name}</b> – mã {currentBooking.code}, trả phòng {currentBooking.checkOut.split('-').reverse().join('/')}</div>
          )}
          <div className="grid g2">
            <Field label="Số phòng"><input value={room.id} disabled={!room.isNew} onChange={(e) => setRoom({ ...room, id: e.target.value })} /></Field>
            <Field label="Tầng"><input type="number" value={room.floor} onChange={(e) => setRoom({ ...room, floor: e.target.value })} disabled={!isAdmin} /></Field>
            <Field label="Loại phòng">
              <select value={room.typeId} onChange={(e) => setRoom({ ...room, typeId: e.target.value })} disabled={!isAdmin}>
                {db.roomTypes.map((t) => <option key={t.id} value={t.id}>{t.name} – {money(t.price)}</option>)}
              </select>
            </Field>
            <Field label="Trạng thái">
              <select value={room.status} disabled={room.status === 'occupied'} onChange={(e) => setRoom({ ...room, status: e.target.value })}>
                {Object.entries(ROOM_STATUS).filter(([k]) => k !== 'occupied' || room.status === 'occupied').map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>
          </div>
          <div className="mt"><Field label="Ghi chú"><textarea value={room.note} onChange={(e) => setRoom({ ...room, note: e.target.value })} /></Field></div>
          {!room.isNew && room.status !== 'occupied' && (
            <div className="row mt">
              <span className="small muted">Đổi nhanh:</span>
              <button className="btn ghost sm" onClick={() => { setRoomStatus(room.id, 'available'); setRoom(null) }}>Sẵn sàng</button>
              <button className="btn ghost sm" onClick={() => { setRoomStatus(room.id, 'cleaning'); setRoom(null) }}>Cần dọn</button>
              <button className="btn ghost sm" onClick={() => { setRoomStatus(room.id, 'maintenance', room.note || 'Bảo trì'); setRoom(null) }}>Bảo trì</button>
            </div>
          )}
        </Modal>
      )}

      {type && (
        <Modal title={type.isNew ? 'Thêm loại phòng' : `Sửa loại phòng ${type.name}`} onClose={() => setType(null)}
          footer={<><button className="btn ghost" onClick={() => setType(null)}>Hủy</button><button className="btn" onClick={submitType}>Lưu</button></>}>
          <div className="grid g2">
            <Field label="Mã loại"><input value={type.id} disabled={!type.isNew} onChange={(e) => setType({ ...type, id: e.target.value.toUpperCase() })} /></Field>
            <Field label="Tên loại phòng"><input value={type.name} onChange={(e) => setType({ ...type, name: e.target.value })} /></Field>
            <Field label="Giá / đêm (VNĐ)"><input type="number" value={type.price} onChange={(e) => setType({ ...type, price: e.target.value })} /></Field>
            <Field label="Sức chứa (người)"><input type="number" value={type.capacity} onChange={(e) => setType({ ...type, capacity: e.target.value })} /></Field>
            <Field label="Diện tích (m²)"><input type="number" value={type.area} onChange={(e) => setType({ ...type, area: e.target.value })} /></Field>
            <Field label="Giường"><input value={type.beds} onChange={(e) => setType({ ...type, beds: e.target.value })} /></Field>
            <Field label="Hướng nhìn"><input value={type.view} onChange={(e) => setType({ ...type, view: e.target.value })} /></Field>
            <Field label="Màu hiển thị"><input type="color" value={type.color} onChange={(e) => setType({ ...type, color: e.target.value })} style={{ height: 40 }} /></Field>
          </div>
          <div className="grid mt">
            <Field label="Tiện nghi (cách nhau dấu phẩy)"><input value={type.amenities} onChange={(e) => setType({ ...type, amenities: e.target.value })} /></Field>
            <Field label="Mô tả"><textarea value={type.description} onChange={(e) => setType({ ...type, description: e.target.value })} /></Field>
          </div>
        </Modal>
      )}
    </>
  )
}

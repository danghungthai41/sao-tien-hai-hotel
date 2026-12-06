# Website đặt phòng & quản lý Khách sạn Sao Hải Tiến

Đồ án thực tập tại doanh nghiệp – **Khách sạn Sao Hải Tiến** (Khu du lịch sinh thái biển Hải Tiến, Hoằng Hóa, Thanh Hóa)

| | |
|---|---|
| Sinh viên | **Đặng Hùng Thái** |
| MSSV | 2410060099 |
| Lớp | 24TXTHC1 |
| Giảng viên hướng dẫn | Nguyễn Kim Hưng |
| Công nghệ | ReactJS 19, Vite 5, React Router 6, Recharts, Lucide Icons |

## Website trực tuyến

Triển khai miễn phí trên **Vercel**: vercel.com/new → Import repo này → Framework Preset: **Vite** → Deploy. Vercel tự build lại mỗi lần đẩy code lên nhánh `main`.

(Có sẵn workflow GitHub Pages trong `.github/workflows/deploy.yml` nếu tài khoản dùng được GitHub Actions.)

## Xem ngay (không cần cài đặt)

Mở file **`CHAY-NGAY.html`** bằng Chrome/Edge (bấm đúp). Đây là bản đã đóng gói của toàn bộ website.

> Lưu ý: **không** mở trực tiếp file `index.html` – đó là file mã nguồn, chỉ chạy được qua `npm run dev`.

## Chạy mã nguồn

Yêu cầu: Node.js 18 trở lên (kiểm tra bằng `node -v`). Tải tại https://nodejs.org (bản LTS).

```bash
cd sao-hai-tien-hotel
npm install
npm run dev          # trình duyệt tự mở http://localhost:5173
npm run build        # build bản triển khai vào thư mục dist/
npm run build:single # đóng gói toàn bộ website thành 1 file dist/index.html (mở trực tiếp bằng trình duyệt)
```

## Tài khoản demo

| Vai trò | Tài khoản | Mật khẩu |
|---|---|---|
| Quản lý | admin | admin123 |
| Lễ tân | letan | 123456 |
| Buồng phòng | buongphong | 123456 |

## 10 phân hệ theo 10 tuần

| Tuần | Phân hệ | Đường dẫn |
|---|---|---|
| 1 | Khảo sát & Website giới thiệu khách sạn | `/#/` |
| 2 | Quản lý phòng & loại phòng (sơ đồ phòng theo tầng) | `/#/admin/rooms` |
| 3 | Đặt phòng trực tuyến, chống trùng lịch, lịch phòng 14 ngày | `/#/dat-phong`, `/#/admin/bookings` |
| 4 | Lễ tân: check-in/check-out, khách vãng lai, hồ sơ khách, khai báo lưu trú | `/#/admin/frontdesk` |
| 5 | Dịch vụ phát sinh & hóa đơn thanh toán (in hóa đơn) | `/#/admin/services` |
| 6 | Buồng phòng & bảo trì (Kanban) | `/#/admin/housekeeping` |
| 7 | Nhân sự, phân quyền, ca làm việc, nhật ký | `/#/admin/staff` |
| 8 | Dashboard, báo cáo doanh thu/công suất/ADR/RevPAR, đánh giá khách | `/#/admin`, `/#/admin/reports` |
| 9 | Giá theo mùa, phụ thu cuối tuần, mã khuyến mãi | `/#/admin/pricing` |
| 10 | Cài đặt thông tin, sao lưu/khôi phục, tự kiểm tra dữ liệu, kịch bản kiểm thử | `/#/admin/settings` |

Trang tổng hợp tiến độ: `/#/tien-do`

## Cấu trúc thư mục

```
src/
├── main.jsx                 # Điểm khởi chạy, HashRouter
├── App.jsx                  # Định tuyến + kiểm tra quyền
├── index.css                # Giao diện chung
├── data/
│   ├── seed.js              # Dữ liệu mẫu: loại phòng, phòng, dịch vụ, nhân viên...
│   └── project.js           # Thông tin sinh viên & kế hoạch 10 tuần
├── context/HotelContext.jsx # Quản lý dữ liệu + toàn bộ nghiệp vụ (lưu localStorage)
├── utils/format.js          # Định dạng tiền, ngày, xuất CSV
├── utils/pricing.js         # Tính giá theo mùa, cuối tuần, mã khuyến mãi (T9)
├── utils/integrity.js       # Tự kiểm tra dữ liệu + kịch bản kiểm thử (T10)
├── components/              # Layout, sơ đồ phòng, hóa đơn, UI dùng chung
└── pages/
    ├── public/              # Trang chủ, đặt phòng, tra cứu (phía khách)
    ├── admin/               # 10 module quản trị
    ├── Login.jsx
    └── Progress.jsx         # Tiến độ thực tập
```

## Ghi chú

- Dữ liệu lưu trong `localStorage` của trình duyệt (không cần cài server). Menu **Khôi phục dữ liệu mẫu** (tài khoản admin) để làm mới.
- Số phòng, giá phòng, dịch vụ trong `src/data/seed.js` là dữ liệu minh họa – cập nhật theo số liệu thực tế khách sạn cung cấp.
- Ngày bắt đầu thực tập chỉnh trong `src/data/project.js` (`startDate`).
- Hướng phát triển: thay `HotelContext` bằng REST API (Node.js/Express + MySQL hoặc Firebase), tích hợp thanh toán VietQR, kết nối kênh OTA.

## Xử lý lỗi thường gặp

| Hiện tượng | Cách xử lý |
|---|---|
| Mở `index.html` thấy trang trắng / thông báo hướng dẫn | Chạy `npm run dev` rồi vào http://localhost:5173, hoặc mở `CHAY-NGAY.html` |
| `npm` không phải lệnh hợp lệ | Chưa cài Node.js – cài bản LTS tại nodejs.org rồi mở lại Terminal |
| `npm run dev` báo lỗi phiên bản Node | Cập nhật Node.js lên bản 18 trở lên |
| Cổng 5173 đang bận | Vite tự chuyển sang 5174, 5175… – xem dòng `Local:` trong Terminal |
| Bản đồ Google không hiện | Cần có kết nối Internet |

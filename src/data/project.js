// Thông tin đồ án & kế hoạch 10 tuần – chỉnh sửa tại đây nếu cần
export const STUDENT = {
  name: 'Đặng Hùng Thái',
  mssv: '2410060099',
  className: '24TXTHC1',
  advisor: 'Nguyễn Kim Hưng',
  company: 'Khách sạn Sao Hải Tiến',
  companyAddress: 'Khu du lịch sinh thái biển Hải Tiến, Hoằng Hóa, Thanh Hóa',
  topic: 'Xây dựng website đặt phòng và quản lý vận hành Khách sạn Sao Hải Tiến bằng ReactJS',
  // Ngày bắt đầu thực tập (thứ Hai của tuần 1) – sửa theo lịch thực tế
  startDate: '2026-12-07',
}

export const WEEKS = [
  {
    week: 1, title: 'Khảo sát doanh nghiệp & Website giới thiệu', path: '/',
    goal: 'Tìm hiểu quy trình vận hành khách sạn, thu thập yêu cầu, dựng khung dự án ReactJS và trang giới thiệu cho khách.',
    tasks: [
      'Khảo sát cơ cấu tổ chức, các bộ phận: lễ tân, buồng phòng, nhà hàng, kế toán',
      'Phỏng vấn quản lý/lễ tân về quy trình đặt phòng – nhận phòng – trả phòng hiện tại (sổ sách, Excel, điện thoại)',
      'Xác định vấn đề: trùng phòng mùa cao điểm, khó theo dõi trạng thái phòng, tổng hợp doanh thu thủ công',
      'Khởi tạo dự án Vite + React, cấu trúc thư mục, React Router, bộ style chung',
      'Xây dựng trang chủ: giới thiệu, hạng phòng, dịch vụ, bản đồ, liên hệ, đánh giá',
    ],
    output: 'Báo cáo khảo sát, danh sách yêu cầu chức năng, trang chủ website',
  },
  {
    week: 2, title: 'Quản lý phòng & loại phòng', path: '/admin/rooms',
    goal: 'Số hóa toàn bộ phòng của khách sạn, theo dõi trạng thái phòng theo thời gian thực.',
    tasks: [
      'Thiết kế dữ liệu: loại phòng (giá, sức chứa, tiện nghi), phòng (số phòng, tầng, trạng thái)',
      'Sơ đồ phòng trực quan theo tầng, tô màu theo trạng thái: trống / có khách / đã đặt / đang dọn / bảo trì',
      'Thêm – sửa – xóa phòng và loại phòng, cập nhật giá theo mùa',
      'Lọc phòng theo tầng, loại, trạng thái',
    ],
    output: 'Module Phòng & loại phòng',
  },
  {
    week: 3, title: 'Đặt phòng trực tuyến & quản lý đặt phòng', path: '/admin/bookings',
    goal: 'Cho khách đặt phòng online, chống trùng lịch, lễ tân xử lý đơn tập trung.',
    tasks: [
      'Form tìm phòng trống theo ngày nhận/trả, số khách, hạng phòng',
      'Thuật toán kiểm tra trùng lịch (giao khoảng ngày) và tự động gán phòng',
      'Sinh mã đặt phòng, trang tra cứu/hủy đặt phòng cho khách',
      'Màn hình quản lý đặt phòng: lọc theo trạng thái/nguồn, xác nhận, hủy, sửa',
      'Lịch phòng (timeline) 14 ngày để nhìn tổng quan công suất',
    ],
    output: 'Trang đặt phòng cho khách, module Quản lý đặt phòng',
  },
  {
    week: 4, title: 'Lễ tân: Check-in / Check-out & hồ sơ khách', path: '/admin/frontdesk',
    goal: 'Rút ngắn thời gian làm thủ tục, lưu hồ sơ khách phục vụ khai báo lưu trú.',
    tasks: [
      'Danh sách khách đến / khách đi trong ngày',
      'Check-in: nhập CCCD/hộ chiếu, quốc tịch; nhận khách vãng lai (walk-in)',
      'Đổi phòng cho khách đang ở',
      'Check-out: tính tiền phòng theo số đêm thực tế + dịch vụ, giảm giá, phương thức thanh toán',
      'Quản lý hồ sơ khách hàng, lịch sử lưu trú; xuất danh sách khai báo lưu trú (CSV)',
    ],
    output: 'Module Lễ tân & Khách hàng',
  },
  {
    week: 5, title: 'Dịch vụ & hóa đơn thanh toán', path: '/admin/services',
    goal: 'Ghi nhận đầy đủ dịch vụ phát sinh, không thất thoát doanh thu, in hóa đơn cho khách.',
    tasks: [
      'Danh mục dịch vụ: ăn uống, hải sản, BBQ, minibar, giặt ủi, thuê xe, tour, phụ thu',
      'Gọi dịch vụ cho phòng đang có khách',
      'Lập hóa đơn khi check-out, trừ tiền cọc, in hóa đơn',
      'Tra cứu lịch sử hóa đơn theo ngày, phương thức thanh toán',
    ],
    output: 'Module Dịch vụ & Hóa đơn',
  },
  {
    week: 6, title: 'Buồng phòng & bảo trì', path: '/admin/housekeeping',
    goal: 'Phối hợp lễ tân – buồng phòng – kỹ thuật, phòng luôn sẵn sàng đón khách.',
    tasks: [
      'Tự sinh công việc dọn phòng khi khách check-out',
      'Bảng Kanban: Cần làm – Đang làm – Hoàn thành, phân công nhân viên',
      'Báo hỏng / bảo trì thiết bị, khóa phòng khi đang sửa',
      'Hoàn thành công việc → phòng tự chuyển sang trạng thái “Trống”',
    ],
    output: 'Module Buồng phòng & Bảo trì',
  },
  {
    week: 7, title: 'Nhân sự, phân quyền & ca làm việc', path: '/admin/staff',
    goal: 'Bảo mật hệ thống, mỗi bộ phận chỉ thấy chức năng của mình.',
    tasks: [
      'Đăng nhập / đăng xuất, lưu phiên làm việc',
      'Phân quyền 3 vai trò: Quản lý, Lễ tân, Buồng phòng/Kỹ thuật',
      'Quản lý nhân viên: thêm, sửa, khóa tài khoản',
      'Lịch phân ca làm việc theo tuần',
      'Nhật ký hoạt động (ai làm gì, lúc nào)',
    ],
    output: 'Module Nhân sự & Phân quyền',
  },
  {
    week: 8, title: 'Báo cáo thống kê & đánh giá khách', path: '/admin/reports',
    goal: 'Cung cấp số liệu cho ban quản lý ra quyết định kinh doanh.',
    tasks: [
      'Dashboard tổng quan: công suất phòng, khách đến/đi, doanh thu tháng',
      'Biểu đồ doanh thu theo ngày, công suất, ADR, RevPAR',
      'Cơ cấu doanh thu theo hạng phòng, nguồn khách, top dịch vụ',
      'Xuất báo cáo CSV/Excel',
      'Quản lý & phản hồi đánh giá của khách',
    ],
    output: 'Dashboard, module Báo cáo & Đánh giá',
  },
  {
    week: 9, title: 'Giá theo mùa & khuyến mãi', path: '/admin/pricing',
    goal: 'Tăng doanh thu mùa cao điểm, kích cầu mùa thấp điểm, thu hút khách đặt trực tiếp.',
    tasks: [
      'Bảng mùa giá: hè cao điểm, lễ 30/4, 2/9, Tết Dương lịch (+%), mùa đông thấp điểm (−%)',
      'Phụ thu đêm cuối tuần (thứ Sáu, thứ Bảy)',
      'Tính tiền phòng theo từng đêm, hiển thị chi tiết giá cho khách khi đặt online',
      'Mã khuyến mãi: giảm % / số tiền, số đêm tối thiểu, mức giảm tối đa, thời hạn, giới hạn lượt dùng',
      'Lịch giá 5 tuần trực quan; thống kê hiệu quả từng mã khuyến mãi',
    ],
    output: 'Module Giá mùa & Khuyến mãi, áp mã trong trang đặt phòng',
  },
  {
    week: 10, title: 'Cài đặt, sao lưu, kiểm thử & bàn giao', path: '/admin/settings',
    goal: 'Đảm bảo hệ thống an toàn, đúng dữ liệu, khách sạn tự vận hành được sau thực tập.',
    tasks: [
      'Trang cài đặt thông tin khách sạn (tên, hotline, địa chỉ, giờ nhận/trả phòng, tọa độ bản đồ)',
      'Sao lưu dữ liệu ra file JSON và khôi phục từ file',
      'Tự kiểm tra toàn vẹn dữ liệu: trùng phòng, sai trạng thái, hóa đơn cộng sai, thiếu CCCD',
      'Bộ 18 kịch bản kiểm thử, ghi kết quả Đạt/Không đạt',
      'Đóng gói triển khai, hướng dẫn sử dụng, bàn giao, hoàn thiện báo cáo thực tập',
    ],
    output: 'Module Cài đặt & Kiểm thử, sản phẩm hoàn chỉnh + báo cáo',
  },
]

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# OmniGym Frontend — Clean Code & Architectural Guidelines

## 1. Kiến trúc phân tách Component (Feature Folder Pattern)
- **Giới hạn độ dài file:** Một Component chính tuyệt đối KHÔNG vượt quá **350–400 dòng**.
- **Quy tắc tổ chức thư mục:** Mọi màn hình/tính năng có từ **2 Modal/Drawer trở lên** hoặc có bảng dữ liệu phức tạp PHẢI tách thành thư mục độc lập:
  - `types.ts`: Toàn bộ interface, type, DTO của màn hình.
  - `[feature]-utils.ts`: Toàn bộ hàm tính toán, lọc, format cục bộ của màn hình.
  - `[Name]Modal.tsx`: Mỗi Modal/Popup là một file độc lập, nhận props rõ ràng.
  - `[MainComponent].tsx`: File chính điều phối state, SWR fetching và router.
  - `index.ts`: Barrel export đầy đủ ra ngoài để giữ nguyên import path.

## 2. Nguyên tắc Không lặp hàm (DRY - Single Source of Truth)
- **CẤM TUYỆT ĐỐI** tự viết lại các hàm tiện ích cục bộ trong từng component:
  - **Định dạng tiền tệ:** BẮT BUỘC dùng `formatCurrency(amount)` từ `@/lib/format` (tự động ra `600,000 VND`). CẤM tự viết `new Intl.NumberFormat` hay hàm `formatVND` riêng rẽ.
  - **Định dạng số nguyên:** Dùng `formatNumber(num)` từ `@/lib/format`.
  - **Định dạng ngày tháng:** Dùng `formatDate`, `formatTime`, `formatDateTime` từ `@/lib/format`.
  - **Nối class Tailwind CSS:** BẮT BUỘC dùng `cn(...)` từ `@/lib/utils`. CẤM dùng template string cộng chuỗi thủ công.
  - **Gọi API:** BẮT BUỘC dùng `api.get`, `api.post` từ `@/lib/api-client` (đã có cơ chế gắn Bearer Token & silent refresh).

## 3. An toàn dữ liệu & Chống lỗi toán học (Math & Data Safety)
- **Chống lỗi chia cho 0 (`NaN`):** Khi tính tỉ lệ phần trăm, conversion rate, tiến độ buổi tập:
  - BẮT BUỘC kiểm tra mẫu số: `total > 0 ? (completed / total) * 100 : 0`. Tuyệt đối không để xảy ra `NaN%` trên UI.
- **Chống lỗi mảng rỗng (`Infinity`):**
  - Khi dùng `Math.min(...)` hoặc `Math.max(...)` trên mảng, BẮT BUỘC kiểm tra mảng có phần tử và giá trị hợp lệ (`isFinite`) trước khi tính toán.
- **Bóc tách dữ liệu API an toàn:**
  - Luôn kiểm tra cấu trúc dữ liệu trả về linh hoạt: `const data = (res && "data" in res && res.data ? res.data : res)`.

## 4. Chống tràn giao diện & Mã màu chuẩn thương hiệu
- **Chống tràn thẻ (UI Overflow):**
  - Mọi hàng chứa nhiều badge (trạng thái + số bài tập + tag) BẮT BUỘC có `flex-wrap gap-1 min-w-0`.
  - Thẻ card phải luôn có `overflow-hidden w-full`.
  - Tên bài tập, tên học viên phải có `truncate` hoặc `line-clamp-1 / line-clamp-2` kèm `title="..."`.
- **Độ rộng tối thiểu của bảng/lưới (Table Minimum Width):**
  - Bảng ma trận hoặc bàn cờ 7 ngày phải thiết lập `min-w-[980px]` và bọc trong container `overflow-x-auto`.
- **Mã màu chuẩn nhận diện:**
  - Đồng bộ 100% tone màu xanh thương hiệu OmniGym: **Emerald Green** (`emerald-500`, `emerald-400`, `emerald-950/20`), không tùy tiện dùng màu xanh dương `blue-*`.

## 5. Quy chuẩn Next.js & Chống lỗi Hydration
- **Không đọc LocalStorage trực tiếp trong initial state:**
  - Tuyệt đối KHÔNG viết: `useState(() => localStorage.getItem(...))` vì gây lỗi **Hydration Mismatch** giữa Server (SSR) và Client.
  - Phải khởi tạo state bằng giá trị mặc định, sau đó đọc `localStorage` và cập nhật lại state bên trong `useEffect(() => { ... }, [])`.
- **An toàn sự kiện Click & Navigation:**
  - Bọc `try/catch` khi khởi tạo `new URL(...)`.
  - Chặn lỗ hổng Open Redirect: Kiểm tra URL redirect phải là đường dẫn nội bộ bắt đầu bằng 1 dấu gạch chéo `/` duy nhất (không nhận `//` hay `http://`).

## 6. Tiêu chí kiểm duyệt bắt buộc trước khi Commit
- Chạy `npx tsc --noEmit` đạt **0 lỗi TypeScript**.
- Chạy `npm run build` thành công 100%.

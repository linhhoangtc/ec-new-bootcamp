# EC New Bootcamp (TeenCare)

Hệ thống học tập cho bootcamp EC New 5 ngày: lộ trình theo ngày có khóa, bài nộp có trainer duyệt, quiz tự chấm, phiếu chấm role-play, luyện với phụ huynh AI, Coach Mai (NPC) dẫn đường, và dashboard cho sales lead. Giao diện tiếng Việt, theo bộ nhận diện TeenCare.

## 1. Chạy thế nào

Yêu cầu: Node.js 22 trở lên. Không cần cài database (dùng Postgres nhúng PGlite trong `./.data`).

```bash
npm install
cp .env.example .env.local      # đặt SEED_PASSWORD (mật khẩu các tài khoản demo); AI_GATEWAY_API_KEY nếu muốn bật AI
npm run dev                     # http://localhost:3000
```

Lần chạy đầu tự tạo bảng và seed dữ liệu demo. Xóa `./.data` để làm lại từ đầu. Thêm học viên thật: `npm run add-hire` (khi server đã tắt) hoặc trang `/quan-tri` (tài khoản lead).

Triển khai: đặt `DATABASE_URL` tới một Postgres bất kỳ (Supabase/Neon free tier), `SEED_DEMO=false`, và `AI_GATEWAY_API_KEY` (trên Vercel thì AI Gateway tự xác thực). Hai tính năng AI (phụ huynh AI, chat với Coach Mai) chỉ bật khi có key; phần còn lại chạy không cần AI.

Kiểm thử: `npm test` (xem mục 4).

## 2. Ai dùng

| Vai trò | Trang | Dùng để |
|---|---|---|
| **EC New (học viên)** | `/hoc-vien` | Việc của hôm nay, lộ trình 5 ngày, nộp bài viết cho từng việc, đọc kịch bản 25 lượt/ngày, quiz, nhật ký gọi, nộp 2 cuộc gọi, bài học + hình minh họa (`/hoc-vien/bai-hoc/[ngày]`), luyện với phụ huynh AI, khảo sát ngày 6 |
| **Trainer** | `/trainer` | Việc cần chấm hôm nay, duyệt / trả lại bài nộp, phiếu chấm role-play #1, #2 và tốt nghiệp (9 tiêu chí), bảng sẵn sàng theo năng lực, ghi chú cho học viên, giáo án + chế độ trình chiếu (`/trainer/giao-an/[ngày]/slides`) |
| **Sales lead** | `/lead`, `/quan-tri` | Trạng thái từng học viên, việc cần quyết định, chất lượng dây chuyền (tỉ lệ ra lò, đạt lần 1 từng cổng, dòng trượt nhiều nhất, điểm quiz), ramp sau tốt nghiệp; quản lý khóa, tài khoản, mật khẩu |

Tài khoản demo (mật khẩu = `SEED_PASSWORD`): `trainer@ecnew.test`, `lead@ecnew.test`, học viên `an@`, `binh@`, `chau@`, `dung@ecnew.test` (mỗi người ở một trạng thái khác nhau: đúng tiến độ, bị chặn ở cổng, đã tốt nghiệp).

## 3. Lịch chạy

Không có cron. Mọi thứ tính từ **ngày bắt đầu khóa** (ngày 0, giờ Việt Nam) mỗi lần mở trang.

| Mốc | Nội dung | Điều kiện mở |
|---|---|---|
| Ngày 0 | Chuẩn bị: tài liệu, game tape, quiz đầu vào ≥85% | Từ ngày bắt đầu khóa |
| Ngày 1 | Quy trình, CRM & SLA, Intro | Xong ngày 0 |
| Ngày 2 | Discovery; **Role-play test #1** (trainer chấm 6 dòng) | Xong ngày 1 |
| Ngày 3 | Pitch & close; **gọi thật lead cũ (L3)** từ chiều | Xong ngày 2 và đạt test #1 |
| Ngày 4 | Cả kịch bản, 5 câu chốt + AAA; **Role-play test #2** (9 dòng, có dòng trượt ngay) | Xong ngày 3 |
| Ngày 5 | Xử lí từ chối; nộp 2 cuộc gọi; **Tốt nghiệp** (9 tiêu chí, phải đạt hết) | Xong ngày 4 và đạt test #2 |
| Ngày 6 | Khảo sát riêng; lead mới; bắt đầu ramp | Tốt nghiệp |
| Tuần 2–6 | Cổng 1 (5/7 ngày ≥10 hội thoại, 0 lead mất SLA) → Cổng 2 (tỉ lệ chốt) | Trong cửa sổ 60 ngày |

Trong ngày: 08:30–17:40, nghỉ trưa 12:00–13:30, check-in cuối ngày 17:45. Một ngày chỉ mở khi ngày trước xong hết việc bắt buộc, đạt cổng của ngày đó, **và** lịch khóa đã tới ngày đó (làm trước không mở sớm). Coach Mai nhắc theo giờ: trưa chưa đủ 10 lượt đọc, 16h chưa đủ 20, 17h chưa ghi nhật ký gọi. Trượt tốt nghiệp: làm lại ngày 4–5, thi lại ngày 8.

## 4. Kết quả bộ kiểm

`npm test` chạy Vitest: **7 file, 86 ca kiểm, 86 đạt / 0 trượt** (1,3 giây). Báo cáo đầy đủ: [docs/test-results.txt](docs/test-results.txt).

| File | Ca | Kiểm gì |
|---|---|---|
| `tests/curriculum.test.ts` | 10 | 6 ngày đúng thứ tự, id duy nhất, mọi việc là bài nộp có đề bài, quiz mỗi ngày đúng ngưỡng, 3 cổng đúng ngày, phiếu chấm 6/9/9 dòng gắn với 9 năng lực |
| `tests/quizzes.test.ts` | 20 | 6 ngân hàng (15 + 5×12 câu) hợp lệ, không lộ đáp án xuống trình duyệt, chấm đúng ngưỡng 80%/85% (9/12 trượt, 10/12 đạt; 12/15 trượt, 13/15 đạt) |
| `tests/progress.test.ts` | 19 | Mở khóa theo ngày, đi trước lịch, chậm lịch, bị chặn ở cổng và hết chặn, tốt nghiệp, từng loại việc (quiz, bài nộp, link bắt buộc, luyện AI, nhật ký), bảng sẵn sàng, cổng ramp |
| `tests/coach.test.ts` | 10 | Tour 8 bước, một việc tiếp theo duy nhất, nhắc khẩn khi bị chặn / bị trả bài / chậm, nhắc theo giờ, chế độ sau tốt nghiệp |
| `tests/content.test.ts` | 14 | 7 giáo án, bản học viên ẩn phần trainer và đáp án, mọi link việc→bài học trỏ đúng tiêu đề, 9 hình minh họa render ra SVG đúng bảng màu TeenCare, kịch bản, persona, slug |
| `tests/db.test.ts` | 7 | Khởi tạo PGlite thật + DDL + seed, băm mật khẩu, trạng thái tính ra của 4 học viên demo (đúng tiến độ / bị chặn / tốt nghiệp + ramp) |
| `tests/smoke.test.ts` | 6 | HTTP trên app đang chạy: /login 200, các trang riêng chuyển về /login khi chưa đăng nhập, logo được phục vụ (tự bỏ qua nếu server tắt) |

Ngoài ra: `npx tsc --noEmit` và `npx eslint src` sạch (0 lỗi).

## 5. Minh chứng chạy

Chưa có link public (triển khai đang hoãn). Ảnh chụp từ bản chạy local với dữ liệu demo, trong [docs/screenshots](docs/screenshots):

| | |
|---|---|
| ![Đăng nhập](docs/screenshots/01-dang-nhap.jpg) | ![Học viên: hôm nay](docs/screenshots/02-hoc-vien-hom-nay.jpg) |
| ![Bài nộp](docs/screenshots/03-hoc-vien-bai-nop.jpg) | ![Quiz: kết quả](docs/screenshots/04-quiz-ket-qua.jpg) |
| ![Bài học + minh họa](docs/screenshots/05-bai-hoc-minh-hoa.jpg) | ![Trainer: danh sách](docs/screenshots/06-trainer-danh-sach.jpg) |
| ![Trainer: phiếu chấm](docs/screenshots/07-trainer-phieu-cham.jpg) | ![Giáo án: trình chiếu](docs/screenshots/08-giao-an-trinh-chieu.jpg) |
| ![Lead: dashboard](docs/screenshots/09-lead-dashboard.jpg) | ![Lead: bootcamp & ramp](docs/screenshots/10-lead-bootcamp-ramp.jpg) |

## Cấu trúc

- `src/lib/curriculum.ts` chương trình, phiếu chấm, kịch bản, cổng ramp · `src/lib/progress.ts` mở khóa, sẵn sàng · `src/lib/coach.ts` luật Coach Mai · `src/lib/quizzes.ts` chấm quiz
- `content/lessons/*.md` giáo án (marker `{{illustration:id}}` → `src/components/illustrations/`) · `content/quizzes/*.json` ngân hàng câu hỏi
- `src/app/globals.css` token thương hiệu TeenCare (amber `#FFAC08`, cream `#FFFAEF`, Inter) · `public/brand/` logo và mascot gốc

## Còn để trống

Giá gói và ưu đãi (đánh dấu `[CẦN BỔ SUNG]` trong giáo án), mục tiêu Cổng 2 (TBC), link public, nhắc ngoài app (Zalo/email).

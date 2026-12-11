# Khảo thí

Trang thí sinh làm bài (vào phòng thi, làm bài, nộp bài). Tách ra từ `kaizen-FE` để đẩy git và deploy riêng.

App nhân viên trong `kaizen-FE` vẫn giữ bản màn thi của riêng nó (thi thử, xem bài). Sửa trang thí sinh thì sửa trong folder này.

## Chạy local

```bash
npm install
npm run dev
```

Mở http://localhost:5174/kaizen/kaizen-vue/

## Build

```bash
npm run build
```

Thư mục `dist` đã được xếp theo đường dẫn `/kaizen/kaizen-vue/` để đưa lên Netlify.

## Biến môi trường

Xem `.env.example`.

- `VITE_API_URL`: backend, hiện `https://kz.s2.technology`
- `VITE_ENTRANCE_TEST_ORIGIN`: domain trang thi. Khi thí sinh mở đúng domain này, API đi cùng origin rồi proxy `/api`.

# Khảo thí

Trang thí sinh làm bài (vào phòng thi, làm bài, nộp bài). Tách ra từ `kaizen-FE` để đẩy git và deploy riêng.

App nhân viên trong `kaizen-FE` vẫn giữ bản màn thi của riêng nó (thi thử, xem bài). Sửa trang thí sinh thì sửa trong folder này.

## Chạy local

```bash
npm install
npm run dev
```

Mở http://localhost:5174/

## Build

```bash
npm run build
```

Kết quả nằm trong thư mục `dist`. Trang chạy ở gốc domain (`/`).

## Netlify

Site tạm: https://test-nlnn.netlify.app

```bash
npm run deploy:netlify
```

Lệnh này build rồi đẩy `dist` lên site `test-nlnn`. Request `/api` được chuyển tới `https://kz.s2.technology`. Link cũ dạng `/kaizen/kaizen-vue/...` được chuyển về đường dẫn mới.

## Build Docker Image and push

Chạy từ thư mục `khao-thi`. Script đọc tag image trong `k8s-deployment.yaml` (và tag trong lệnh bên dưới nếu cao hơn), tăng số cuối khi còn cùng tháng, hoặc đặt `năm.tháng.1` khi sang tháng mới. Push xong mới ghi tag mới vào hai file này.

```bash
npm run build:image
```

for amd64 arch (tag được `build.sh` cập nhật sau mỗi lần push thành công):
```bash
docker buildx build . --push --platform linux/amd64 --tag registry.s2.technology/khaothi/khao-thi:2026.12.4
```

Sau khi image lên Harbor, apply namespace `khao-thi`:

```bash
kubectl apply -f k8s-deployment.yaml
```

Secret `harborcred` nằm ở namespace `kaizen`, phải copy sang namespace `khao-thi` thì cluster kéo được image. Khi đã mua domain, sửa `host` trong Ingress rồi trỏ DNS tới IP ingress.

## Biến môi trường

Xem `.env.example`.

- `VITE_API_URL`: backend, hiện `https://kz.s2.technology`.
- `VITE_ENTRANCE_TEST_ORIGIN`: khi build cho Netlify thì là `https://test-nlnn.netlify.app`, trình duyệt gọi `/api` cùng site. Trên Kubernetes để trống, container đọc biến lúc chạy.

# Khảo thí

Trang thí sinh làm bài (vào phòng thi, làm bài, nộp bài). Tách ra từ `kaizen-FE` để đẩy git và deploy riêng.

App nhân viên trong `kaizen-FE` vẫn giữ bản màn thi của riêng nó (thi thử, xem bài). Sửa trang thí sinh thì sửa trong folder này.

Backend riêng nằm ở `../khao-thi-api`. Production hiện vẫn gọi `https://kz.s2.technology` (API trong `kaizen_backend`). Khi chuyển server, đổi `VITE_API_URL` sang API mới. Đường dẫn `/api/kaizen/jp-exam/...` giữ nguyên.

## Chạy local

```bash
npm install
npm run dev
```

Mở http://localhost:5174/. Lệnh này đọc `.env.development` và gọi API local `http://localhost:8010` (`khao-thi-api`). Góc trên màn hình có nhãn xanh `LOCAL`.

Muốn mở trang local nhưng gọi API production:

```bash
npm run dev:pro
```

Nhãn chuyển thành cam `PRO`. Lệnh này không deploy.

## Build và deploy

```bash
npm run build
npm run deploy:netlify
```

Cả hai lệnh đều ép `--mode production` và đọc `.env.production` (`https://kz.s2.technology`). Bản build không có nhãn LOCAL/PRO.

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

URL không đặt trong `.env`. File theo lệnh:

| Lệnh | File | API |
| --- | --- | --- |
| `npm run dev` | `.env.development` | `http://localhost:8010` |
| `npm run dev:pro` | `.env.production` | `https://kz.s2.technology` |
| `npm run build`, `npm run deploy:netlify` | `.env.production` | `https://kz.s2.technology` |

`VITE_ENTRANCE_TEST_ORIGIN` chỉ có ở production (`https://test-nlnn.netlify.app`) để trình duyệt gọi `/api` cùng site Netlify. Local để trống. Trên Kubernetes, container ghi đè bằng biến lúc chạy. Máy mình muốn URL khác thì tạo `.env.development.local` hoặc `.env.production.local`, hai file này không commit.

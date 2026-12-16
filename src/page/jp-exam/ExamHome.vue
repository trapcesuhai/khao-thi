<template>
  <main class="home">
    <section class="card">
      <p class="kicker">Phòng thi</p>
      <h1>Quét mã để mở ca thi</h1>
      <p class="hint">Mã này cố định. Điện thoại nhập mật khẩu, chọn ca trong ngày, rồi xác nhận. Máy này sẽ mở đúng ca đó.</p>
      <div class="qr-wrap">
        <img v-if="qrUrl" :src="qrUrl" alt="Mã QR mở ca thi" />
      </div>
      <p class="link">{{ pageUrl }}</p>
    </section>
  </main>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import QRCode from 'qrcode';
import { JpExamService } from '../../services/JpExamService';

const pageUrl = `${window.location.origin}/mo-ca`;
const qrUrl = ref('');
let alive = true;
let opening = false;
let pollTimer = 0;

const clearPoll = () => {
  if (!pollTimer) return;
  clearTimeout(pollTimer);
  pollTimer = 0;
};

const schedule = (ms) => {
  clearPoll();
  if (!alive || opening) return;
  pollTimer = window.setTimeout(poll, ms);
};

const poll = async () => {
  if (!alive || opening) return;
  try {
    const data = await JpExamService.getRoomOpen();
    if (!alive || opening) return;
    if (data?.path) {
      const claimed = await JpExamService.claimRoomOpen();
      if (!alive || opening) return;
      if (claimed?.path) {
        opening = true;
        clearPoll();
        window.location.assign(claimed.path);
        return;
      }
    }
  } catch {
    /* hỏi lại ở lượt sau */
  }
  schedule(1000);
};

onMounted(async () => {
  qrUrl.value = await QRCode.toDataURL(pageUrl, { width: 320, margin: 1, errorCorrectionLevel: 'M' });
  if (!alive) return;
  poll();
});

onUnmounted(() => {
  alive = false;
  clearPoll();
});
</script>

<style scoped>
.home {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  padding: 24px 16px;
  background:
    radial-gradient(900px 420px at 50% -10%, rgba(79, 140, 255, 0.28), transparent 60%),
    #f3f6fb;
  color: #10203a;
}
.card {
  width: min(440px, 100%);
  box-sizing: border-box;
  padding: 28px 28px 22px;
  border-radius: 24px;
  background: #fff;
  box-shadow: 0 24px 60px rgba(37, 99, 235, 0.12);
  text-align: center;
}
.kicker {
  margin: 0 0 8px;
  color: #2563eb;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
h1 {
  margin: 0;
  font-size: 28px;
  line-height: 1.25;
  letter-spacing: -0.03em;
}
.hint {
  margin: 10px 0 0;
  color: #64748b;
  font-size: 15px;
  line-height: 1.5;
}
.qr-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 280px;
  margin-top: 18px;
}
img {
  width: min(280px, 72vw);
  height: auto;
  border-radius: 12px;
}
.link {
  margin: 8px 0 0;
  color: #64748b;
  font-size: 13px;
  word-break: break-all;
}
</style>

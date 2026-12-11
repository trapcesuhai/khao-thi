<template>
  <div class="join" v-loading="loading">
    <div class="orbit" aria-hidden="true">
      <span class="blob blob-a" />
      <span class="blob blob-b" />
      <span class="blob blob-c" />
      <span class="ring" />
    </div>
    <section v-if="session" class="card">
      <p class="kicker">Vào phòng thi</p>
      <ul class="meta">
        <li>
          <small>Loại đề</small>
          <strong>{{ session.exam_type_name }}</strong>
        </li>
        <li>
          <small>Cấp độ</small>
          <strong>{{ levelLabel(session.level) }}</strong>
        </li>
        <li class="meta-time">
          <small>Thời gian bắt đầu</small>
          <strong>
            <span>{{ startDate }}</span>
            <em v-if="startTime">{{ startTime }}</em>
          </strong>
        </li>
      </ul>
      <label class="field-label">Mã dự thi</label>
      <el-input
        v-model="code"
        size="large"
        placeholder="Nhập mã dự thi"
        @keyup.enter="enter"
      />
      <el-button class="enter" type="primary" size="large" :loading="saving" @click="enter">
        Vào thi
      </el-button>
    </section>
    <section v-else-if="!loading" class="card empty">
      <h1>Không tìm thấy ca thi</h1>
      <p>Link vào thi không đúng hoặc ca thi đã bị hủy.</p>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { levelLabel } from '../../constants/jpExam';
import { JpExamService, apiMessage } from '../../services/JpExamService';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const saving = ref(false);
const session = ref(null);
const code = ref('');
const startDate = computed(() => {
  const value = String(session.value?.starts_on || '').trim();
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : value;
});
const startTime = computed(() => String(session.value?.starts_time || '').trim());

const load = async () => {
  loading.value = true;
  try {
    session.value = await JpExamService.getPublicSession(route.params.code);
  } catch (error) {
    session.value = null;
    ElMessage.error(apiMessage(error, 'Không tìm thấy ca thi'));
  } finally {
    loading.value = false;
  }
};

const missingSeat = (error) => error?.response?.status === 404
  && /Không tìm thấy (học viên|ứng viên)/.test(apiMessage(error, ''));

const enter = async () => {
  const value = code.value.trim();
  if (!value) {
    ElMessage.warning('Hãy nhập mã dự thi.');
    return;
  }
  saving.value = true;
  try {
    const order = /^\d+$/.test(value) ? ['deal', 'student'] : ['student', 'deal'];
    let data = null;
    let lastError = null;
    for (const type of order) {
      try {
        data = await JpExamService.joinPublicSession(route.params.code, { type, code: value });
        break;
      } catch (error) {
        lastError = error;
        if (!missingSeat(error)) throw error;
      }
    }
    if (!data) throw lastError;
    if (data.session) {
      try { sessionStorage.setItem(`session_meta_${data.token}`, JSON.stringify(data.session)); } catch {}
    }
    router.push(`/jp-exam-room/${data.token}`);
  } catch (error) {
    const message = apiMessage(error, 'Không mở được bài thi');
    ElMessage.error(missingSeat(error) ? 'Không tìm thấy mã dự thi này trong ca thi.' : message);
  } finally {
    saving.value = false;
  }
};

onMounted(load);
</script>

<style scoped>
.join {
  position: fixed;
  inset: 0;
  overflow: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  padding: 24px 16px;
  color: #10203a;
  background:
    radial-gradient(1200px 520px at 50% -10%, rgba(79, 140, 255, 0.38), transparent 58%),
    radial-gradient(900px 480px at 100% 110%, rgba(56, 189, 248, 0.22), transparent 50%),
    linear-gradient(180deg, #eef4ff 0%, #f7f9fc 48%, #eef6ff 100%);
}
.orbit {
  position: fixed;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}
.blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(18px);
  opacity: 0.7;
  animation: drift 14s ease-in-out infinite;
}
.blob-a {
  width: 280px;
  height: 280px;
  left: -80px;
  top: 12%;
  background: #93c5fd;
}
.blob-b {
  width: 340px;
  height: 340px;
  right: -90px;
  bottom: -60px;
  background: #67e8f9;
  animation-duration: 18s;
  animation-direction: reverse;
}
.blob-c {
  width: 180px;
  height: 180px;
  left: 18%;
  bottom: 12%;
  background: #c4b5fd;
  animation-duration: 12s;
}
.ring {
  position: absolute;
  width: 520px;
  height: 520px;
  left: 50%;
  top: 46%;
  transform: translate(-50%, -50%);
  border: 1px solid rgba(59, 130, 246, 0.16);
  border-radius: 50%;
  animation: pulse-ring 6s ease-out infinite;
}
.ring::before,
.ring::after {
  content: '';
  position: absolute;
  inset: 46px;
  border: 1px solid rgba(59, 130, 246, 0.1);
  border-radius: 50%;
}
.ring::after { inset: 92px; }
.card {
  position: relative;
  z-index: 1;
  width: min(440px, 100%);
  box-sizing: border-box;
  padding: 28px 28px 26px;
  border: 1px solid rgba(255, 255, 255, 0.8);
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.82);
  box-shadow:
    0 24px 60px rgba(37, 99, 235, 0.14),
    0 2px 8px rgba(15, 23, 42, 0.04);
  backdrop-filter: blur(18px);
  animation: rise 0.7s cubic-bezier(0.22, 1, 0.36, 1);
}
.kicker {
  margin: 0 0 6px;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #2563eb;
  animation: rise 0.7s 0.1s both;
}
h1 {
  margin: 0;
  font-size: 28px;
  line-height: 1.25;
  letter-spacing: -0.03em;
  animation: rise 0.7s 0.16s both;
}
.meta {
  display: grid;
  grid-template-columns: 1fr 1fr;
  margin: 16px 0 22px;
  padding: 0;
  list-style: none;
  overflow: hidden;
  border-radius: 16px;
  background: linear-gradient(180deg, rgba(239, 246, 255, 0.95) 0%, rgba(248, 250, 252, 0.9) 100%);
  box-shadow: inset 0 0 0 1px rgba(147, 197, 253, 0.45);
  animation: rise 0.7s 0.2s both;
}
.meta li {
  margin: 0;
  padding: 12px 14px 11px;
  min-width: 0;
  animation: rise 0.55s both;
}
.meta li:first-child { border-right: 1px solid rgba(147, 197, 253, 0.4); }
.meta li:nth-child(1) { animation-delay: 0.18s; }
.meta li:nth-child(2) { animation-delay: 0.24s; }
.meta li:nth-child(3) { animation-delay: 0.3s; }
.meta small {
  display: block;
  margin-bottom: 3px;
  color: #64748b;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.meta strong {
  display: block;
  overflow: hidden;
  color: #0f172a;
  font-size: 13px;
  font-weight: 700;
  line-height: 1.35;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.meta-time {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border-top: 1px solid rgba(147, 197, 253, 0.4);
}
.meta-time small { margin: 0; }
.meta-time strong {
  display: flex;
  align-items: center;
  gap: 8px;
  overflow: visible;
  font-size: 14px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.meta-time em {
  font-style: normal;
  padding: 4px 10px;
  border-radius: 999px;
  background: #2563eb;
  color: #fff;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.02em;
}
.field-label {
  display: block;
  margin-bottom: 8px;
  font-size: 13px;
  font-weight: 700;
  color: #334155;
  animation: rise 0.7s 0.34s both;
}
:deep(.el-input) { animation: rise 0.7s 0.38s both; }
:deep(.el-input__wrapper) {
  border-radius: 12px !important;
  box-shadow: 0 0 0 1px #dbe3f0 inset !important;
  padding: 4px 12px;
  transition: box-shadow 0.2s ease, transform 0.2s ease;
}
:deep(.el-input__wrapper:hover) {
  box-shadow: 0 0 0 1px #93c5fd inset !important;
}
:deep(.el-input__wrapper.is-focus) {
  transform: translateY(-1px);
  box-shadow: 0 0 0 2px #60a5fa inset, 0 8px 20px rgba(37, 99, 235, 0.12) !important;
}
.enter {
  width: 100%;
  height: 46px;
  margin-top: 16px;
  border: 0;
  border-radius: 12px;
  font-weight: 800;
  letter-spacing: 0.01em;
  overflow: hidden;
  background: linear-gradient(180deg, #4f8cff 0%, #2563eb 100%);
  box-shadow: 0 10px 22px rgba(37, 99, 235, 0.28);
  animation: rise 0.7s 0.42s both;
  transition: transform 0.18s ease, box-shadow 0.18s ease, filter 0.18s ease;
}
.enter:hover {
  transform: translateY(-1px);
  filter: brightness(1.04);
  box-shadow: 0 14px 26px rgba(37, 99, 235, 0.34);
}
.enter:active { transform: translateY(0); }
.empty { text-align: center; }
.empty h1 { font-size: 22px; }
.empty p { margin: 10px 0 0; color: #64748b; }
@keyframes rise {
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: none; }
}
@keyframes drift {
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  50% { transform: translate3d(18px, -22px, 0) scale(1.08); }
}
@keyframes pulse-ring {
  0%, 100% { opacity: 0.55; transform: translate(-50%, -50%) scale(1); }
  50% { opacity: 1; transform: translate(-50%, -50%) scale(1.04); }
}
@media (prefers-reduced-motion: reduce) {
  .blob, .ring, .card, .kicker, h1, .meta li, .field-label, .enter,
  :deep(.el-input) { animation: none; }
}
</style>

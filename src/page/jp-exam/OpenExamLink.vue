<template>
  <main class="page">
    <section class="card">
      <p class="kicker">Mở ca thi</p>
      <template v-if="phase === 'password'">
        <h1>Nhập mật khẩu</h1>
        <p class="hint">Đúng mật khẩu thì chọn ca thi trong hôm nay. Máy phòng thi sẽ mở ca đó.</p>
        <el-input
          v-model="password"
          type="password"
          show-password
          size="large"
          placeholder="Mật khẩu"
          @keydown.enter.exact.prevent="loadSessions"
        />
        <el-button class="send" type="primary" size="large" :loading="saving" @click="loadSessions">
          Xem ca trong ngày
        </el-button>
      </template>
      <template v-else-if="phase === 'pick'">
        <h1>Ca thi {{ dayLabel }}</h1>
        <p v-if="!sessions.length" class="hint">Hôm nay chưa có ca thi.</p>
        <div v-else class="sessions">
          <button
            v-for="session in sessions"
            :key="session.code"
            type="button"
            class="session"
            :class="{ on: session.code === selected }"
            @click="selected = session.code"
          >
            <strong>{{ session.starts_time }} · {{ session.name }}</strong>
            <span>{{ session.exam_type_name }}<template v-if="session.level"> · {{ session.level }}</template></span>
            <span v-if="session.room_name || session.place_name">{{ [session.place_name, session.room_name].filter(Boolean).join(' · ') }}</span>
          </button>
        </div>
        <el-button class="send" type="primary" size="large" :loading="saving" :disabled="!selected" @click="submit">
          Xác nhận mở
        </el-button>
      </template>
      <template v-else>
        <h1>Đã gửi</h1>
        <p class="hint">Máy phòng thi đang mở ca này.</p>
        <p class="path">{{ sentPath }}</p>
      </template>
    </section>
  </main>
</template>

<script setup>
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import { JpExamService, apiMessage } from '../../services/JpExamService';

const phase = ref('password');
const password = ref('');
const sessions = ref([]);
const dayLabel = ref('');
const selected = ref('');
const saving = ref(false);
const sentPath = ref('');

const loadSessions = async () => {
  if (!password.value.trim()) {
    ElMessage.warning('Hãy nhập mật khẩu.');
    return;
  }
  saving.value = true;
  try {
    const data = await JpExamService.listRoomSessions(password.value);
    sessions.value = Array.isArray(data?.sessions) ? data.sessions : [];
    dayLabel.value = data?.day || '';
    selected.value = sessions.value.length === 1 ? sessions.value[0].code : '';
    phase.value = 'pick';
  } catch (error) {
    ElMessage.error(apiMessage(error, 'Không lấy được ca thi.'));
  } finally {
    saving.value = false;
  }
};

const submit = async () => {
  if (!selected.value) {
    ElMessage.warning('Hãy chọn ca thi.');
    return;
  }
  saving.value = true;
  try {
    const data = await JpExamService.submitRoomOpen(password.value, selected.value);
    const time = data?.starts_time ? `${data.starts_time} · ` : '';
    sentPath.value = `${time}${data?.name || data?.path || ''}`;
    phase.value = 'done';
  } catch (error) {
    ElMessage.error(apiMessage(error, 'Không mở được ca thi.'));
  } finally {
    saving.value = false;
  }
};
</script>

<style scoped>
.page {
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
  padding: 28px 24px 24px;
  border-radius: 24px;
  background: #fff;
  box-shadow: 0 24px 60px rgba(37, 99, 235, 0.12);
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
  font-size: 26px;
  line-height: 1.25;
  letter-spacing: -0.03em;
}
.hint {
  margin: 10px 0 18px;
  color: #64748b;
  font-size: 15px;
  line-height: 1.5;
}
.link {
  margin-top: 14px;
}
.send {
  width: 100%;
  margin-top: 16px;
  height: 46px;
  border-radius: 12px;
  font-weight: 800;
}
.path {
  margin: 0;
  padding: 12px 14px;
  border-radius: 12px;
  background: #f8fafc;
  color: #0f172a;
  font-size: 14px;
  line-height: 1.45;
  word-break: break-all;
}
.sessions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 46vh;
  overflow: auto;
}
.session {
  display: flex;
  flex-direction: column;
  gap: 2px;
  width: 100%;
  margin: 0;
  padding: 12px 14px;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: #fff;
  color: #0f172a;
  text-align: left;
  cursor: pointer;
}
.session strong {
  font-size: 15px;
}
.session span {
  color: #64748b;
  font-size: 13px;
}
.session.on {
  border-color: #2563eb;
  background: #eff6ff;
}
:deep(.el-textarea__inner) {
  border-radius: 12px;
  padding: 12px;
  font-size: 15px;
}
</style>

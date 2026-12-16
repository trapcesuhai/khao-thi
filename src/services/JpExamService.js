import api from '../api.js';

const unwrap = (res) => res.data;

export function apiMessage(error, fallback) {
  return error?.response?.data?.message || fallback;
}

export function apiErrors(error) {
  return error?.response?.data?.errors || {};
}

export function apiCode(error) {
  return error?.response?.data?.code || '';
}

export function examClientKey() {
  const name = 'jp-exam-client';
  try {
    let key = localStorage.getItem(name);
    if (!key) {
      key = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
      localStorage.setItem(name, key);
    }
    return key;
  } catch {
    return '';
  }
}

export function examClientTab() {
  const name = 'jp-exam-tab';
  try {
    let key = sessionStorage.getItem(name);
    if (!key) {
      key = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
      sessionStorage.setItem(name, key);
    }
    return key;
  } catch {
    return '';
  }
}

const examClientConfig = (extra = {}) => ({
  ...extra,
  headers: {
    ...(extra.headers || {}),
    'X-Exam-Client': examClientKey(),
    'X-Exam-Tab': examClientTab(),
  },
});

export const JpExamService = {
  getMeta: (params) => api.get('/api/kaizen/jp-exam/meta', { params }).then(unwrap),
  getOptionItems: (kind) => api.get('/api/kaizen/jp-exam/option-items', { params: kind ? { kind } : {} }).then(unwrap),
  saveOptionItem: (data, id) => (id
    ? api.put(`/api/kaizen/jp-exam/option-items/${id}`, data)
    : api.post('/api/kaizen/jp-exam/option-items', data)
  ).then(unwrap),
  deleteOptionItem: (id) => api.delete(`/api/kaizen/jp-exam/option-items/${id}`).then(unwrap),

  getSectionOptions: () => api.get('/api/kaizen/jp-exam/section-options').then(unwrap),

  getTypes: (params) => api.get('/api/kaizen/jp-exam/types', { params }).then(unwrap),
  createType: (data) => api.post('/api/kaizen/jp-exam/types', data).then(unwrap),
  updateType: (id, data) => api.put(`/api/kaizen/jp-exam/types/${id}`, data).then(unwrap),
  setTypeStatus: (id, status) => api.put(`/api/kaizen/jp-exam/types/${id}/status`, { status }).then(unwrap),
  deleteType: (id, moveToTypeId) => api.delete(`/api/kaizen/jp-exam/types/${id}`, {
    data: moveToTypeId ? { move_to_type_id: moveToTypeId } : {},
  }).then(unwrap),

  getExams: (params) => api.get('/api/kaizen/jp-exam/exams', { params }).then(unwrap),
  getExam: (id) => api.get(`/api/kaizen/jp-exam/exams/${id}`).then((res) => res.data?.data),
  previewExam: (id) => api.get(`/api/kaizen/jp-exam/exams/${id}/preview`).then((res) => res.data?.data),
  savePassGroups: (id, passGroups) => api.put(`/api/kaizen/jp-exam/exams/${id}/pass-groups`, { pass_groups: passGroups }).then(unwrap),
  saveExam: (data, id) => (id
    ? api.put(`/api/kaizen/jp-exam/exams/${id}`, data)
    : api.post('/api/kaizen/jp-exam/exams', data)
  ).then(unwrap),
  setExamStatus: (id, status) => api.put(`/api/kaizen/jp-exam/exams/${id}/status`, { status }).then(unwrap),
  deleteExam: (id) => api.delete(`/api/kaizen/jp-exam/exams/${id}`).then(unwrap),

  getSection: (id) => api.get(`/api/kaizen/jp-exam/sections/${id}`).then((res) => res.data?.data),
  saveSection: (examId, data, sectionId) => (sectionId
    ? api.put(`/api/kaizen/jp-exam/sections/${sectionId}`, { ...data, exam_id: examId })
    : api.post(`/api/kaizen/jp-exam/exams/${examId}/sections`, data)
  ).then(unwrap),
  deleteSection: (id) => api.delete(`/api/kaizen/jp-exam/sections/${id}`).then(unwrap),
  saveObjectiveHint: (id, data) => api.put(`/api/kaizen/jp-exam/objectives/${id}/hint`, data).then(unwrap),

  getQuestions: (params) => api.get('/api/kaizen/jp-exam/questions', { params }).then(unwrap),
  getQuestion: (id, params) => api.get(`/api/kaizen/jp-exam/questions/${id}`, { params }).then((res) => res.data?.data),
  saveQuestion: (data, id) => (id
    ? api.put(`/api/kaizen/jp-exam/questions/${id}`, data)
    : api.post('/api/kaizen/jp-exam/questions', data)
  ).then(unwrap),
  setQuestionActive: (id, isActive, status) => api.put(`/api/kaizen/jp-exam/questions/${id}/active`, {
    is_active: isActive,
    ...(status ? { status } : {}),
  }).then(unwrap),
  deleteQuestion: (id) => api.delete(`/api/kaizen/jp-exam/questions/${id}`).then(unwrap),

  getSessions: (params) => api.get('/api/kaizen/jp-exam/sessions', { params }).then(unwrap),
  createSession: (data) => api.post('/api/kaizen/jp-exam/sessions', data).then(unwrap),
  updateSession: (id, data) => api.put(`/api/kaizen/jp-exam/sessions/${id}`, data).then(unwrap),
  cancelSession: (id, reason) => api.put(`/api/kaizen/jp-exam/sessions/${id}/cancel`, { reason }).then(unwrap),
  getSessionStudents: (id) => api.get(`/api/kaizen/jp-exam/sessions/${id}/students`).then(unwrap),
  searchSessionStudents: (q) => api.get('/api/kaizen/jp-exam/sessions/student-search', { params: { q } }).then(unwrap),
  addSessionStudents: (id, studentCodes) => api.post(`/api/kaizen/jp-exam/sessions/${id}/students`, { student_codes: studentCodes }).then(unwrap),
  addSessionDeal: (id, idDeal) => api.post(`/api/kaizen/jp-exam/sessions/${id}/deals`, { id_deal: idDeal }).then(unwrap),
  assignSessionPapers: (id) => api.post(`/api/kaizen/jp-exam/sessions/${id}/assign-papers`).then(unwrap),
  assignSessionSeatPaper: (id, seatId, examId) => api.post(`/api/kaizen/jp-exam/sessions/${id}/students/${seatId}/assign-paper`, { exam_id: examId }).then(unwrap),
  shuffleAssignSeatPaper: (id, seatId) => api.post(`/api/kaizen/jp-exam/sessions/${id}/students/${seatId}/shuffle-paper`).then(unwrap),
  removeSessionStudent: (id, seatId) => api.delete(`/api/kaizen/jp-exam/sessions/${id}/students/${seatId}`).then(unwrap),
  saveSeatScores: (id, seatId, data) => api.put(`/api/kaizen/jp-exam/sessions/${id}/students/${seatId}/scores`, data).then(unwrap),
  getStudentExamHistory: (code, identity = 'student') => api.get(`/api/kaizen/jp-exam/students/${encodeURIComponent(code)}/history`, { params: { identity } }).then(unwrap),
  getRoomOpen: () => api.get('/api/kaizen/jp-exam/public/room-open', {
    params: { t: Date.now() },
    headers: { 'Cache-Control': 'no-cache', Pragma: 'no-cache' },
  }).then((res) => res.data?.data),
  listRoomSessions: (password) => api.post('/api/kaizen/jp-exam/public/room-open/sessions', { password }).then((res) => res.data?.data),
  submitRoomOpen: (password, code) => api.post('/api/kaizen/jp-exam/public/room-open', { password, code }).then((res) => res.data?.data),
  claimRoomOpen: () => api.post('/api/kaizen/jp-exam/public/room-open/claim').then((res) => res.data?.data),
  createExamBridge: () => api.post('/api/kaizen/jp-exam/public/bridge').then((res) => res.data?.data),
  getExamBridge: (id) => api.get(`/api/kaizen/jp-exam/public/bridge/${id}`, {
    params: { t: Date.now() },
    headers: { 'Cache-Control': 'no-cache', Pragma: 'no-cache' },
  }).then((res) => res.data?.data),
  submitExamBridge: (id, link) => api.post(`/api/kaizen/jp-exam/public/bridge/${id}`, { link }).then((res) => res.data?.data),
  consumeExamBridge: (id) => api.post(`/api/kaizen/jp-exam/public/bridge/${id}/consume`).then((res) => res.data?.data),
  cancelExamBridge: (id) => api.post(`/api/kaizen/jp-exam/public/bridge/${id}/cancel`).then((res) => res.data?.data),
  getPublicSession: (code) => api.get(`/api/kaizen/jp-exam/public/sessions/${code}`).then((res) => res.data?.data),
  joinPublicSession: (code, payload) => api.post(`/api/kaizen/jp-exam/public/sessions/${code}/join`, { ...payload, client_key: examClientKey() }, examClientConfig()).then((res) => res.data?.data),
  getTakePaper: (id) => api.get(`/api/kaizen/jp-exam/take/${id}`).then((res) => res.data?.data),
  startTake: (id) => api.post(`/api/kaizen/jp-exam/take/${id}/start`).then((res) => res.data?.data),
  submitTake: (id, answers) => api.post(`/api/kaizen/jp-exam/take/${id}/submit`, { answers }).then((res) => res.data?.data),
  getPublicPaper: (token) => api.get(`/api/kaizen/jp-exam/public/take/${token}`, examClientConfig()).then((res) => res.data?.data),
  pulsePublicSeat: (token) => api.post(`/api/kaizen/jp-exam/public/take/${token}/presence`, {}, examClientConfig()).then((res) => res.data?.data),
  startPublicTake: (token) => api.post(`/api/kaizen/jp-exam/public/take/${token}/start`, {}, examClientConfig()).then((res) => res.data?.data),
  savePublicAnswers: (token, answers) => api.post(`/api/kaizen/jp-exam/public/take/${token}/answers`, { answers }, examClientConfig()).then((res) => res.data?.data),
  savePublicSectionScore: (token, sectionName, answers) => api.post(`/api/kaizen/jp-exam/public/take/${token}/section`, { section_name: sectionName, answers }, examClientConfig()).then((res) => res.data?.data),
  submitPublicTake: (token, answers) => api.post(`/api/kaizen/jp-exam/public/take/${token}/submit`, { answers }, examClientConfig()).then((res) => res.data?.data),

  uploadFile: (file, folderChild) => {
    const formData = new FormData();
    formData.append('files[]', file);
    formData.append('folderParent', 'kaizen');
    formData.append('folderChild', folderChild);
    return api.post('/api/kaizen/upload-files', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((res) => {
      const item = res.data?.data?.[0];
      const rawUrl = item?.url || '';
      if (!rawUrl) return '';
      const origName = file?.name || item?.original_name || '';
      if (origName && !rawUrl.includes('?filename=') && !rawUrl.includes('&filename=')) {
        const sep = rawUrl.includes('?') ? '&' : '?';
        return `${rawUrl}${sep}filename=${encodeURIComponent(origName)}`;
      }
      return rawUrl;
    });
  },
};

import { computed, ref } from 'vue';

const lockMessages = {
  tab: 'Bạn đã rời khỏi màn hình làm bài. Không được mở tab khác hoặc chuyển sang cửa sổ khác.',
  screenshot: 'Đã chặn thao tác chụp màn hình. Nội dung đề thi đã được che.',
  fullscreen: 'Bài thi phải ở chế độ toàn màn hình. Không được thu nhỏ cửa sổ.',
  noface: 'Không thấy khuôn mặt trong camera. Hãy ngồi thẳng trước máy, không che camera.',
  multiface: 'Phát hiện nhiều người trong khung hình. Chỉ một thí sinh được ở trước camera.',
  camera: 'Camera đã tắt hoặc bị chặn. Bật lại camera rồi quay lại làm bài.',
};

const getLockTitle = (reason) => {
  if (reason === 'screenshot') return 'Đã chặn chụp màn hình';
  if (reason === 'fullscreen') return 'Đã thoát toàn màn hình';
  if (reason === 'noface') return 'Không thấy khuôn mặt';
  if (reason === 'multiface') return 'Có người khác trong khung hình';
  if (reason === 'camera') return 'Camera đã tắt';
  return 'Đã rời khỏi bài thi';
};

export function useExamGuard(isTesting) {
  const wrapperRef = ref(null);
  const shotShieldRef = ref(null);
  const examLocked = ref(false);
  const submitConfirmOpen = ref(false);
  const lockReason = ref('');
  const violationCount = ref(0);
  const proctorVideo = ref(null);
  const faceStatus = ref('Đang bật camera');
  const proctorCollapsed = ref(false);
  const proctorPos = ref(null);
  const lockTitle = computed(() => getLockTitle(lockReason.value));
  const proctorStyle = computed(() => {
    if (!proctorPos.value) return {};
    return { left: `${proctorPos.value.x}px`, top: `${proctorPos.value.y}px`, right: 'auto', bottom: 'auto' };
  });

  let proctor = null;
  let proctorGen = 0;
  let proctorDrag = null;
  let guardBound = false;
  let blurTimer = null;
  let clipboardWipeTimers = [];
  let hotkeyReleaseTimer = null;
  let hotkeyCover = false;
  let ignoreBlurUntil = 0;
  let fullscreenWasActive = false;

  const onProctorPointerDown = (event) => {
    if (event.target.closest('.proctor-toggle')) return;
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    proctorDrag = {
      dx: event.clientX - rect.left,
      dy: event.clientY - rect.top,
      w: rect.width,
      h: rect.height,
      startX: event.clientX,
      startY: event.clientY,
    };
    el.setPointerCapture?.(event.pointerId);
  };

  const onProctorPointerMove = (event) => {
    if (!proctorDrag) return;
    const distance = Math.hypot(event.clientX - proctorDrag.startX, event.clientY - proctorDrag.startY);
    if (distance < 8) return;
    proctorPos.value = {
      x: Math.min(Math.max(8, event.clientX - proctorDrag.dx), Math.max(8, window.innerWidth - proctorDrag.w - 8)),
      y: Math.min(Math.max(8, event.clientY - proctorDrag.dy), Math.max(8, window.innerHeight - proctorDrag.h - 8)),
    };
  };

  const onProctorPointerUp = () => {
    proctorDrag = null;
  };

  const blockExternalNav = (event) => {
    if (!isTesting()) return;
    if (event.target?.closest?.('a')) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  const wipeClipboardOnce = (allowFocus = false) => {
    navigator.clipboard?.writeText?.(' ').catch(() => {});
    if (!allowFocus || !document.hasFocus()) return;
    const parent = wrapperRef.value || document.body;
    try {
      const aux = document.createElement('textarea');
      aux.value = ' ';
      aux.setAttribute('readonly', '');
      aux.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;';
      parent.appendChild(aux);
      aux.focus({ preventScroll: true });
      aux.select();
      document.execCommand('copy');
      aux.remove();
    } catch {
      // Trình duyệt có thể chặn ghi clipboard.
    }
  };

  const stopClipboardWipe = () => {
    clipboardWipeTimers.forEach((timer) => clearTimeout(timer));
    clipboardWipeTimers = [];
  };

  const scheduleClipboardWipe = () => {
    stopClipboardWipe();
    wipeClipboardOnce(true);
    clipboardWipeTimers = [40, 100, 200, 400, 800, 1400, 2200].map((ms) => setTimeout(() => wipeClipboardOnce(false), ms));
  };

  const showShotShieldNow = (reason) => {
    const exam = wrapperRef.value?.querySelector('.testing-container');
    if (exam) {
      exam.classList.add('is-locked');
      exam.style.visibility = 'hidden';
      exam.style.opacity = '0';
    }
    const shield = shotShieldRef.value;
    if (!shield) return;
    const card = shield.querySelector('[data-shot-card]');
    if (card) card.style.display = reason ? 'block' : 'none';
    if (reason) {
      const title = shield.querySelector('[data-shot-title]');
      const message = shield.querySelector('[data-shot-message]');
      const countNode = shield.querySelector('[data-shot-count]');
      if (title) title.textContent = getLockTitle(reason);
      if (message) message.textContent = lockMessages[reason] || lockMessages.tab;
      if (countNode) {
        const next = examLocked.value ? violationCount.value : violationCount.value + 1;
        countNode.textContent = `Lần vi phạm: ${next}`;
      }
    }
    shield.style.visibility = 'visible';
    shield.style.opacity = '1';
    shield.style.pointerEvents = 'auto';
    shield.setAttribute('aria-hidden', 'false');
    void shield.offsetHeight;
  };

  const hideShotShield = () => {
    hotkeyCover = false;
    const shield = shotShieldRef.value;
    if (shield) {
      shield.style.visibility = 'hidden';
      shield.style.opacity = '0';
      shield.style.pointerEvents = 'none';
      shield.setAttribute('aria-hidden', 'true');
    }
    const exam = wrapperRef.value?.querySelector('.testing-container');
    if (exam) {
      exam.style.visibility = '';
      exam.style.opacity = '';
      if (!examLocked.value) exam.classList.remove('is-locked');
    }
  };

  const armKeyboardLock = () => {
    if (!isTesting()) return;
    if (!(document.fullscreenElement || document.webkitFullscreenElement)) return;
    navigator.keyboard?.lock?.().catch(() => {});
  };

  const isPhoneExam = () => {
    const touch = window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
    const shortSide = Math.min(window.innerWidth, window.innerHeight);
    return touch && shortSide <= 900;
  };

  const requestExamFullscreen = () => {
    if (isPhoneExam()) {
      fullscreenWasActive = false;
      return Promise.resolve();
    }
    ignoreBlurUntil = performance.now() + 1200;
    const el = wrapperRef.value || document.documentElement;
    const request = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!request || document.fullscreenElement || document.webkitFullscreenElement) {
      fullscreenWasActive = !!(document.fullscreenElement || document.webkitFullscreenElement);
      armKeyboardLock();
      return Promise.resolve();
    }
    const pending = request.call(el);
    navigator.keyboard?.lock?.().catch(() => {});
    return Promise.resolve(pending).then(() => {
      fullscreenWasActive = true;
      armKeyboardLock();
    }).catch(() => {
      fullscreenWasActive = false;
    });
  };

  const lockExam = (reason) => {
    if (!isTesting()) return;
    if (submitConfirmOpen.value && reason !== 'screenshot') return;
    if (reason === 'screenshot') {
      submitConfirmOpen.value = false;
      showShotShieldNow(reason);
      scheduleClipboardWipe();
    }
    if (examLocked.value) return;
    if (reason !== 'screenshot') showShotShieldNow(reason);
    violationCount.value += 1;
    examLocked.value = true;
    lockReason.value = reason;
  };

  const resumeExam = async () => {
    stopClipboardWipe();
    examLocked.value = false;
    lockReason.value = '';
    hideShotShield();
    proctor?.pause(4000);
    await requestExamFullscreen();
  };

  const cameraErrorMessage = (err) => {
    if (err?.name === 'NotAllowedError') return 'Bạn cần cho phép dùng camera thì mới làm bài được.';
    if (err?.name === 'NotFoundError') return 'Không tìm thấy camera trên máy này.';
    return err?.message || 'Có lỗi xảy ra khi bắt đầu bài thi';
  };

  const startProctor = async () => {
    const gen = ++proctorGen;
    const { createExamProctor } = await import('./examProctor');
    if (gen !== proctorGen) return;
    proctor = createExamProctor({
      video: proctorVideo.value,
      onViolation: (reason) => lockExam(reason),
      onStatus: (count) => {
        if (count <= 0) faceStatus.value = 'Không thấy mặt';
        else if (count === 1) faceStatus.value = 'Đang theo dõi';
        else faceStatus.value = `${count} người trong khung`;
      },
    });
    try {
      await proctor.start();
    } finally {
      if (gen !== proctorGen) proctor?.stop();
    }
  };

  const warmupProctor = () => import('./examProctor').then((mod) => mod.warmupProctor()).catch(() => {});

  const stopProctor = () => {
    proctorGen += 1;
    proctor?.stop();
    proctor = null;
  };

  const lockExamAudio = () => {
    wrapperRef.value?.querySelectorAll('audio').forEach((audio) => {
      audio.controlsList?.add?.('nodownload');
      audio.setAttribute('controlsList', 'nodownload');
      audio.setAttribute('disableRemotePlayback', '');
      audio.draggable = false;
      audio.addEventListener('contextmenu', (event) => event.preventDefault());
      audio.addEventListener('dragstart', (event) => event.preventDefault());
    });
  };

  const isModifierKey = (event) => ['Shift', 'Control', 'Alt', 'Meta', 'OS'].includes(event.key || '');

  const isScreenshotKey = (event) => {
    const key = event.key || '';
    const code = event.code || '';
    if (
      key === 'PrintScreen' || code === 'PrintScreen' ||
      key === 'Insert' || code === 'Insert' ||
      key === 'F13' || code === 'F13' ||
      event.keyCode === 44 || event.keyCode === 45
    ) return true;
    if (['s', 'S'].includes(key) && (event.shiftKey || event.altKey || event.metaKey || event.ctrlKey)) return true;
    const ctrl = event.ctrlKey || event.metaKey;
    return ctrl && event.shiftKey && ['3', '4', '5'].includes(key);
  };

  const onGuardKeyDown = (event) => {
    if (!isTesting()) return;
    armKeyboardLock();
    if (isScreenshotKey(event)) {
      event.preventDefault();
      event.stopPropagation();
      showShotShieldNow('screenshot');
      if (!event.repeat) lockExam('screenshot');
      return;
    }
    if (isModifierKey(event) || event.metaKey || event.altKey) {
      const key = event.key || '';
      const lead = key === 'Shift' || key === 'Meta' || key === 'OS' || key === 'Alt' || event.metaKey || event.altKey;
      if (!lead) return;
      event.preventDefault();
      event.stopPropagation();
      showShotShieldNow();
      hotkeyCover = true;
      clearTimeout(hotkeyReleaseTimer);
      if (!event.repeat && (key === 'Meta' || key === 'OS' || key === 'Alt' || event.metaKey)) lockExam('screenshot');
      return;
    }
    const ctrl = event.ctrlKey || event.metaKey;
    const blockNav = ctrl && ['t', 'T', 'n', 'N', 'w', 'W', 'p', 'P', 'u', 'U', 'Tab'].includes(event.key);
    const blockDevtools = event.key === 'F12' || (ctrl && event.shiftKey && ['i', 'I', 'j', 'J', 'c', 'C'].includes(event.key));
    if (blockNav || blockDevtools) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  const onGuardKeyUp = (event) => {
    if (!isTesting()) return;
    if (isScreenshotKey(event)) {
      event.preventDefault();
      showShotShieldNow('screenshot');
      lockExam('screenshot');
      return;
    }
    if (!isModifierKey(event) || examLocked.value || !hotkeyCover) return;
    const released = event.key === 'OS' ? 'Meta' : event.key;
    const stillHeld = ['Control', 'Shift', 'Alt', 'Meta'].some((name) => name !== released && event.getModifierState?.(name));
    if (stillHeld) return;
    clearTimeout(hotkeyReleaseTimer);
    hotkeyReleaseTimer = setTimeout(() => {
      if (!isTesting() || examLocked.value) return;
      if (!document.hasFocus()) lockExam('screenshot');
      else hideShotShield();
    }, 300);
  };

  const onVisibility = () => {
    if (isTesting() && document.hidden) lockExam('tab');
  };

  const onWindowBlur = () => {
    if (!isTesting() || examLocked.value || submitConfirmOpen.value) return;
    if (performance.now() < ignoreBlurUntil) return;
    if (hotkeyCover) {
      showShotShieldNow('screenshot');
      lockExam('screenshot');
      return;
    }
    showShotShieldNow();
    clearTimeout(blurTimer);
    blurTimer = setTimeout(() => {
      if (!isTesting() || examLocked.value) return;
      if (!document.hasFocus()) lockExam('tab');
      else hideShotShield();
    }, 250);
  };

  const onWindowFocus = () => {
    if (!isTesting() || examLocked.value || hotkeyCover) return;
    clearTimeout(blurTimer);
    hideShotShield();
  };

  const onMultiTouch = (event) => {
    if (!isTesting() || !isPhoneExam()) return;
    if ((event.touches?.length || 0) < 3) return;
    event.preventDefault();
    showShotShieldNow('screenshot');
    lockExam('screenshot');
  };

  const onFullscreenChange = () => {
    if (!isTesting()) return;
    if (isPhoneExam()) {
      fullscreenWasActive = false;
      return;
    }
    const active = document.fullscreenElement || document.webkitFullscreenElement;
    if (active) armKeyboardLock();
    if (!active && fullscreenWasActive) lockExam('fullscreen');
    fullscreenWasActive = !!active;
  };

  const onBeforeUnload = (event) => {
    if (!isTesting()) return;
    event.preventDefault();
    event.returnValue = '';
  };

  const onContextMenu = (event) => {
    if (isTesting()) event.preventDefault();
  };

  const startExamGuard = () => {
    if (guardBound) return;
    guardBound = true;
    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', onFullscreenChange);
    window.addEventListener('blur', onWindowBlur);
    window.addEventListener('focus', onWindowFocus);
    window.addEventListener('keydown', onGuardKeyDown, true);
    window.addEventListener('keyup', onGuardKeyUp, true);
    document.addEventListener('touchstart', onMultiTouch, { capture: true, passive: false });
    document.addEventListener('touchmove', onMultiTouch, { capture: true, passive: false });
    window.addEventListener('pointerdown', armKeyboardLock, true);
    window.addEventListener('beforeunload', onBeforeUnload);
    document.addEventListener('contextmenu', onContextMenu);
    requestExamFullscreen();
  };

  const stopExamGuard = () => {
    stopProctor();
    stopClipboardWipe();
    clearTimeout(blurTimer);
    clearTimeout(hotkeyReleaseTimer);
    hotkeyCover = false;
    examLocked.value = false;
    lockReason.value = '';
    hideShotShield();
    navigator.keyboard?.unlock?.();
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    if ((document.fullscreenElement || document.webkitFullscreenElement) && exit) exit.call(document).catch(() => {});
    if (!guardBound) return;
    guardBound = false;
    fullscreenWasActive = false;
    document.removeEventListener('visibilitychange', onVisibility);
    document.removeEventListener('fullscreenchange', onFullscreenChange);
    document.removeEventListener('webkitfullscreenchange', onFullscreenChange);
    window.removeEventListener('blur', onWindowBlur);
    window.removeEventListener('focus', onWindowFocus);
    window.removeEventListener('keydown', onGuardKeyDown, true);
    window.removeEventListener('keyup', onGuardKeyUp, true);
    document.removeEventListener('touchstart', onMultiTouch, true);
    document.removeEventListener('touchmove', onMultiTouch, true);
    window.removeEventListener('pointerdown', armKeyboardLock, true);
    window.removeEventListener('beforeunload', onBeforeUnload);
    document.removeEventListener('contextmenu', onContextMenu);
  };

  return {
    wrapperRef,
    shotShieldRef,
    examLocked,
    submitConfirmOpen,
    lockReason,
    lockTitle,
    lockMessages,
    violationCount,
    proctorVideo,
    faceStatus,
    proctorCollapsed,
    proctorStyle,
    onProctorPointerDown,
    onProctorPointerMove,
    onProctorPointerUp,
    blockExternalNav,
    requestExamFullscreen,
    startProctor,
    warmupProctor,
    stopExamGuard,
    startExamGuard,
    lockExamAudio,
    resumeExam,
    cameraErrorMessage,
  };
}

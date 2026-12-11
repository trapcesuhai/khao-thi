import { FaceDetector, FilesetResolver } from '@mediapipe/tasks-vision';

const WASM_PATH = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.0.1/wasm';
const MODEL_PATH = 'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite';
const NO_FACE_MS = 4000;
const MULTI_FACE_MS = 2000;

let visionReady = null;

export function warmupProctor() {
  if (!visionReady) {
    visionReady = FilesetResolver.forVisionTasks(WASM_PATH).catch((error) => {
      visionReady = null;
      throw error;
    });
  }
  return visionReady;
}

async function createDetector(vision) {
  const model = { modelAssetPath: MODEL_PATH };
  const options = {
    runningMode: 'VIDEO',
    minDetectionConfidence: 0.6
  };
  return FaceDetector.createFromOptions(vision, {
    ...options,
    baseOptions: { ...model, delegate: 'CPU' }
  });
}

export function createExamProctor({ video, onViolation, onStatus }) {
  let detector = null;
  let stream = null;
  let frame = 0;
  let stopped = false;
  let ignoreUntil = 0;
  let noFaceSince = 0;
  let multiSince = 0;
  let lastVideoTime = -1;

  const start = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Trình duyệt không hỗ trợ camera.');
    }
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false
    });
    video.srcObject = stream;
    await video.play();

    const vision = await warmupProctor();
    detector = await createDetector(vision);
    stopped = false;
    ignoreUntil = performance.now() + 3000;
    frame = requestAnimationFrame(tick);

    stream.getVideoTracks()[0]?.addEventListener('ended', () => {
      if (!stopped) onViolation('camera');
    });
  };

  const pause = (ms) => {
    ignoreUntil = performance.now() + ms;
    noFaceSince = 0;
    multiSince = 0;
  };

  const stop = () => {
    stopped = true;
    cancelAnimationFrame(frame);
    detector?.close?.();
    detector = null;
    stream?.getTracks().forEach((track) => track.stop());
    stream = null;
    if (video) video.srcObject = null;
  };

  const tick = () => {
    if (stopped) return;
    frame = requestAnimationFrame(tick);
    if (!detector || video.readyState < 2 || video.currentTime === lastVideoTime) return;
    lastVideoTime = video.currentTime;

    let count = 0;
    try {
      count = detector.detectForVideo(video, performance.now()).detections?.length || 0;
    } catch {
      return;
    }

    const now = performance.now();
    onStatus(count);
    if (now < ignoreUntil) return;

    if (count === 0) {
      multiSince = 0;
      if (!noFaceSince) noFaceSince = now;
      else if (now - noFaceSince >= NO_FACE_MS) onViolation('noface');
    } else if (count >= 2) {
      noFaceSince = 0;
      if (!multiSince) multiSince = now;
      else if (now - multiSince >= MULTI_FACE_MS) onViolation('multiface');
    } else {
      noFaceSince = 0;
      multiSince = 0;
    }
  };

  return { start, stop, pause };
}

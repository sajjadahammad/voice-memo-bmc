import { state } from "./state.js";
import { dom } from "./dom.js";

// Waveform visualization functions
export function drawRecordingWaveform() {
  if (!state.analyser || !state.isRecording) return;

  const canvas = dom.waveformCanvas;
  const ctx = canvas.getContext("2d");

  // Set canvas size
  if (canvas.width !== canvas.offsetWidth) {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }

  state.analyser.getByteTimeDomainData(state.dataArray);

  ctx.fillStyle = "#f5f5f5";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const barWidth = 3;
  const barGap = 2;
  const maxBars = Math.floor(canvas.width / (barWidth + barGap));
  const step = Math.floor(state.dataArray.length / maxBars);

  ctx.fillStyle = "#4a90e2";

  for (let i = 0; i < maxBars; i++) {
    const dataIndex = i * step;
    // Convert byte data (0-255) to normalized value (-1 to 1)
    const normalized = (state.dataArray[dataIndex] - 128) / 128;
    const amplitude = Math.abs(normalized);
    const barHeight = Math.max(2, amplitude * canvas.height * 0.8);
    const x = i * (barWidth + barGap);
    const y = (canvas.height - barHeight) / 2;

    ctx.fillRect(x, y, barWidth, barHeight);
  }

  state.animationFrameId = requestAnimationFrame(drawRecordingWaveform);
}

export function drawPlaybackWaveform(audioBuffer) {
  const canvas = dom.playerWaveform;
  const ctx = canvas.getContext("2d");

  if (canvas.width !== canvas.offsetWidth) {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }

  const data = audioBuffer.getChannelData(0);
  const barWidth = 3;
  const barGap = 2;
  const maxBars = Math.floor(canvas.width / (barWidth + barGap));
  const step = Math.floor(data.length / maxBars);

  // Clear canvas
  ctx.fillStyle = "#f5f5f5";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#4a90e2";

  for (let i = 0; i < maxBars; i++) {
    const start = i * step;
    const end = Math.min(start + step, data.length);

    // Calculate RMS (root mean square) for smoother visualization
    let sum = 0;
    let count = 0;
    for (let j = start; j < end; j++) {
      sum += data[j] * data[j];
      count++;
    }
    const rms = Math.sqrt(sum / count);

    const barHeight = Math.max(2, rms * canvas.height * 0.8);
    const x = i * (barWidth + barGap);
    const y = (canvas.height - barHeight) / 2;

    ctx.fillRect(x, y, barWidth, barHeight);
  }

  // Remove old click handler and add new one
  canvas.removeEventListener("click", handleWaveformSeek);
  canvas.addEventListener("click", handleWaveformSeek);
}

export function drawEmptyWaveform() {
  const canvas = dom.playerWaveform;
  const ctx = canvas.getContext("2d");

  if (canvas.width !== canvas.offsetWidth) {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }

  ctx.fillStyle = "#f5f5f5";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw a placeholder waveform with bars similar to design
  const barWidth = 3;
  const barGap = 2;
  const maxBars = Math.floor(canvas.width / (barWidth + barGap));

  ctx.fillStyle = "#4a90e2";

  for (let i = 0; i < maxBars; i++) {
    // Create a wave-like pattern
    const normalizedPos = i / maxBars;
    const waveHeight =
      (Math.sin(normalizedPos * Math.PI * 4) * 0.5 + 0.5) * 0.7 + 0.2;
    const barHeight = Math.max(2, waveHeight * canvas.height);
    const x = i * (barWidth + barGap);
    const y = (canvas.height - barHeight) / 2;

    ctx.fillRect(x, y, barWidth, barHeight);
  }

  canvas.removeEventListener("click", handleWaveformSeek);
  canvas.addEventListener("click", handleWaveformSeek);
}

export function drawWaveformProgress(progress) {
  const canvas = dom.playerWaveform;
  const ctx = canvas.getContext("2d");

  if (canvas.width !== canvas.offsetWidth || !state.currentAudioBuffer) return;

  // Redraw the waveform with progress indicator
  const data = state.currentAudioBuffer.getChannelData(0);
  const barWidth = 3;
  const barGap = 2;
  const maxBars = Math.floor(canvas.width / (barWidth + barGap));
  const step = Math.floor(data.length / maxBars);
  const progressBar = Math.floor(maxBars * progress);

  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < maxBars; i++) {
    const start = i * step;
    const end = Math.min(start + step, data.length);

    // Calculate RMS
    let sum = 0;
    let count = 0;
    for (let j = start; j < end; j++) {
      sum += data[j] * data[j];
      count++;
    }
    const rms = Math.sqrt(sum / count);

    const barHeight = Math.max(2, rms * canvas.height * 0.8);
    const x = i * (barWidth + barGap);
    const y = (canvas.height - barHeight) / 2;

    // Use different color for played portion
    if (i <= progressBar) {
      ctx.fillStyle = "#a3c4f3";
    } else {
      ctx.fillStyle = "#e5e5e5";
    }

    ctx.fillRect(x, y, barWidth, barHeight);
  }
}

function handleWaveformSeek(e) {
  if (!state.currentAudio) return;

  // Don't seek if clicking on the controls
  const controls = document.querySelector(".player-controls");
  if (controls && controls.contains(e.target)) {
    return;
  }

  const canvas = dom.playerWaveform;
  const rect = canvas.getBoundingClientRect();
  const clickX = e.clientX - rect.left;
  const percentage = Math.max(0, Math.min(1, clickX / canvas.width));

  state.currentAudio.currentTime = percentage * state.currentAudio.duration;
}

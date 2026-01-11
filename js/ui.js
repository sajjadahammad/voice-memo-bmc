import { state } from "./state.js";
import { dom } from "./dom.js";
import { getRecordings, saveRecordings, getRecordingById } from "./storage.js";
import { formatTime, formatDate } from "./utils.js";
import { showModal } from "./modal.js";

// UI rendering and management
export function loadRecordings() {
  const recordings = getRecordings();
  const searchTerm = dom.searchInput ? dom.searchInput.value.toLowerCase() : "";

  // Get active filter from UI state to ensure sync
  const activeTab = document.querySelector(".filter-chip.active");
  const activeFilter = activeTab ? activeTab.dataset.filter : "all";

  let filtered = recordings;

  // Apply tab filter
  if (activeFilter === "starred") {
    filtered = recordings.filter((rec) => rec.isStarred === true);
  } else if (activeFilter === "shared") {
    filtered = recordings.filter((rec) => rec.isShared === true);
  }

  // Apply search filter
  if (searchTerm) {
    filtered = filtered.filter((rec) =>
      rec.title.toLowerCase().includes(searchTerm)
    );
  }

  // Update UI
  if (filtered.length === 0 && !searchTerm) {
    dom.emptyState.style.display = "flex";
    dom.recordingsContainer.innerHTML = "";
    dom.recordingsContainer.style.display = "none";
  } else {
    dom.emptyState.style.display = "none";
    dom.recordingsContainer.style.display = "flex";
    displayRecordings(filtered);
  }
}

function displayRecordings(recordings) {
  dom.recordingsContainer.innerHTML = "";

  recordings.forEach((recording) => {
    const item = createRecordingItem(recording);
    dom.recordingsContainer.appendChild(item);
  });
}

function createRecordingItem(recording) {
  const item = document.createElement("div");
  item.className = "recording-item";
  item.dataset.id = recording.id;

  const dateInfo = formatDate(recording.timestamp);
  const durationStr = formatTime(recording.duration);

  item.innerHTML = `
        <div class="recording-date">${dateInfo.dateStr} · ${
    dateInfo.timeStr
  }</div>
        <div class="recording-title">${recording.title}</div>
        <div class="recording-controls">
            <button class="recording-play-btn-pill" data-id="${recording.id}">
                <i class="bi bi-play-fill play-icon-small"></i>
                <span class="recording-duration">${durationStr}</span>
            </button>
            <div class="recording-progress-wrapper">
                <div class="recording-progress" data-id="${recording.id}">
                    <div class="recording-progress-bar" style="width: 0%"></div>
                </div>
            </div>
            <div class="recording-actions">
                <button class="action-btn star-btn" title="${
                  recording.isStarred ? "Unstar" : "Star"
                }" data-id="${recording.id}">
                    <i class="bi ${
                      recording.isStarred
                        ? "bi-star-fill text-warning"
                        : "bi-star"
                    }"></i>
                </button>
                <button class="action-btn" title="Transcript" data-action="transcript" data-id="${
                  recording.id
                }">
                    <i class="bi bi-file-text"></i>
                </button>
                <button class="action-btn" title="Edit" data-action="edit" data-id="${
                  recording.id
                }">
                    <i class="bi bi-pencil-square"></i>
                </button>
                <button class="action-btn share-btn" title="${
                  recording.isShared ? "Shared" : "Share"
                }" data-action="share" data-id="${recording.id}">
                    <i class="bi bi-send${
                      recording.isShared ? "-fill text-success" : ""
                    }"></i>
                </button>
                <button class="action-btn" title="More options" data-action="more" data-id="${
                  recording.id
                }">
                    <i class="bi bi-three-dots"></i>
                </button>
            </div>
        </div>
    `;

  // Add event listeners
  const starBtn = item.querySelector(".star-btn");
  starBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleStar(recording.id);
  });

  // Add event listeners
  const playBtn = item.querySelector(".recording-play-btn-pill");
  playBtn.addEventListener("click", async (e) => {
    e.stopPropagation();
    const { playRecording } = await import("./playback.js");
    playRecording(recording.id);
  });

  const progressBar = item.querySelector(".recording-progress");
  if (progressBar) {
    progressBar.addEventListener("click", (e) => {
      if (state.currentAudio && state.currentPlayingId === recording.id) {
        const rect = progressBar.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const percentage = Math.max(0, Math.min(1, clickX / rect.width));
        state.currentAudio.currentTime =
          percentage * state.currentAudio.duration;
      }
    });
  }

  const moreBtn = item.querySelector('[data-action="more"]');
  moreBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    showRecordingMenu(recording.id);
  });

  const shareBtn = item.querySelector(".share-btn");
  shareBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleShare(recording.id);
  });

  return item;
}

export function toggleStar(id) {
  const recordings = getRecordings();
  const recording = recordings.find((r) => r.id === id);
  if (recording) {
    recording.isStarred = !recording.isStarred;
    saveRecordings(recordings);
    loadRecordings();
  }
}

export function toggleShare(id) {
  const recordings = getRecordings();
  const recording = recordings.find((r) => r.id === id);
  if (recording) {
    recording.isShared = !recording.isShared;
    saveRecordings(recordings);
    loadRecordings();

    // Also trigger download as before
    downloadRecording(id);
  }
}

export function updateRecordingProgress(id, current, duration) {
  if (duration === 0) return;

  const item = document.querySelector(`.recording-item[data-id="${id}"]`);
  if (!item) return;

  const progressBar = item.querySelector(".recording-progress-bar");
  if (progressBar) {
    const percentage = Math.max(0, Math.min(100, (current / duration) * 100));
    progressBar.style.width = `${percentage}%`;
  }

  // Update play button icon in pill
  const playBtn = item.querySelector(".recording-play-btn-pill");
  const playIcon = playBtn.querySelector(".play-icon-small");

  if (current > 0 && current < duration && state.currentPlayingId === id) {
    playIcon.className = "bi bi-pause-fill play-icon-small";
  } else {
    playIcon.className = "bi bi-play-fill play-icon-small";
  }
}

// Inside showRecordingMenu function:
async function showRecordingMenu(id) {
  const recording = getRecordingById(id);

  if (!recording) return;

  const confirmed = await showModal({
    message: "Delete this recording?",
    confirmText: "OK",
    cancelText: "Cancel",
  });

  if (confirmed) {
    deleteRecording(id);
  }
}

async function deleteRecording(id) {
  const recordings = getRecordings();
  const filtered = recordings.filter((r) => r.id !== id);
  saveRecordings(filtered);
  loadRecordings();

  // If deleted recording was playing, close player
  if (state.currentPlayingId === id) {
    const { closePlayer } = await import("./playback.js");
    await closePlayer();
  }
}

function downloadRecording(id) {
  const recording = getRecordingById(id);

  if (!recording) return;

  // Convert base64 to blob
  fetch(recording.audio)
    .then((response) => response.blob())
    .then((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${recording.title
        .replace(/[^a-z0-9]/gi, "_")
        .toLowerCase()}.webm`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
}

export function handleSearch() {
  loadRecordings();
}

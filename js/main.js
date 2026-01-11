import { initDOM, dom } from "./dom.js";
import { state } from "./state.js";
import { loadRecordings, handleSearch } from "./ui.js";
import { toggleRecording } from "./recording.js";
import { togglePlayback, closePlayer } from "./playback.js";

// Main initialization
document.addEventListener("DOMContentLoaded", () => {
  initDOM();
  loadRecordings();
  setupEventListeners();
});

// Event Listeners
function setupEventListeners() {
  // Record button (in empty state)
  if (dom.recordButton) {
    dom.recordButton.addEventListener("click", toggleRecording);
  }

  // Add button in header (triggers recording)
  if (dom.addBtn) {
    dom.addBtn.addEventListener("click", toggleRecording);
  }

  // Stop recording button (visible during recording)
  if (dom.stopRecordingBtn) {
    dom.stopRecordingBtn.addEventListener("click", () => {
      toggleRecording();
    });
  }

  // Player controls
  dom.playerPlayBtn.addEventListener("click", togglePlayback);
  dom.doneButton.addEventListener("click", closePlayer);

  // Search
  dom.searchInput.addEventListener("input", handleSearch);

  // Filter tabs
  if (dom.filterTabs) {
    const filterButtons = dom.filterTabs.querySelectorAll(".filter-chip");
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.activeFilter = btn.dataset.filter;
        loadRecordings();
      });
    });
  }
}

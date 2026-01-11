// DOM element references
export const dom = {
  recordButton: null,
  waveformCanvas: null,
  recordingStatus: null,
  recordingTime: null,
  recordingsContainer: null,
  emptyState: null,
  recordingUI: null,
  audioPlayer: null,
  playerWaveform: null,
  playerPlayBtn: null,
  playerTime: null,
  doneButton: null,
  audioElement: null,
  searchInput: null,
  addBtn: null,
  filterTabs: null,
  stopRecordingBtn: null,
  modalOverlay: null,
  modalMessage: null,
  modalConfirmBtn: null,
  modalCancelBtn: null,
};

// Initialize DOM references
export function initDOM() {
  dom.recordButton = document.getElementById("recordButton");
  dom.waveformCanvas = document.getElementById("waveformCanvas");
  dom.recordingStatus = document.getElementById("recordingStatus");
  dom.recordingTime = document.getElementById("recordingTime");
  dom.recordingsContainer = document.getElementById("recordingsContainer");
  dom.emptyState = document.getElementById("emptyState");
  dom.recordingUI = document.getElementById("recordingUI");
  dom.audioPlayer = document.getElementById("audioPlayer");
  dom.playerWaveform = document.getElementById("playerWaveform");
  dom.playerPlayBtn = document.getElementById("playerPlayBtn");
  dom.playerTime = document.getElementById("playerTime");
  dom.doneButton = document.getElementById("doneButton");
  dom.audioElement = document.getElementById("audioElement");
  dom.searchInput = document.getElementById("searchInput");
  dom.addBtn = document.getElementById("addBtn");
  dom.filterTabs = document.getElementById("filterTabs");
  dom.stopRecordingBtn = document.getElementById("stopRecordingBtn");
  dom.modalOverlay = document.getElementById("modalOverlay");
  dom.modalMessage = document.getElementById("modalMessage");
  dom.modalConfirmBtn = document.getElementById("modalConfirmBtn");
  dom.modalCancelBtn = document.getElementById("modalCancelBtn");
}

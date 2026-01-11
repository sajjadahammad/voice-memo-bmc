import { dom } from "./dom.js";

export function showModal(options = {}) {
  const {
    title = "Confirmation",
    message = "",
    confirmText = "OK",
    cancelText = "Cancel",
    showCancel = true,
  } = options;

  return new Promise((resolve) => {
    // Update content
    dom.modalMessage.textContent = message;
    dom.modalConfirmBtn.textContent = confirmText;
    dom.modalCancelBtn.textContent = cancelText;

    if (showCancel) {
      dom.modalCancelBtn.style.display = "block";
    } else {
      dom.modalCancelBtn.style.display = "none";
    }

    // Show modal
    dom.modalOverlay.style.display = "flex";

    // Event listeners
    const handleConfirm = () => {
      cleanup();
      resolve(true);
    };

    const handleCancel = () => {
      cleanup();
      resolve(false);
    };

    const cleanup = () => {
      dom.modalConfirmBtn.removeEventListener("click", handleConfirm);
      dom.modalCancelBtn.removeEventListener("click", handleCancel);
      dom.modalOverlay.style.display = "none";
    };

    dom.modalConfirmBtn.addEventListener("click", handleConfirm);
    dom.modalCancelBtn.addEventListener("click", handleCancel);
  });
}

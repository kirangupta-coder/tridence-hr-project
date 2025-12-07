import React from "react";

export default function TemplatesModal({ visible, onClose, onSelect }) {
  if (!visible) return null;

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <h2>Workflow Templates</h2>

        <button
          style={styles.templateBtn}
          onClick={() => onSelect("onboarding")}
        >
          HR Onboarding Workflow
        </button>

        <button style={styles.templateBtn} onClick={() => onSelect("leave")}>
          Leave Approval Workflow
        </button>

        <button style={styles.templateBtn} onClick={() => onSelect("document")}>
          Document Verification Workflow
        </button>

        <button style={styles.closeBtn} onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.4)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 100,
  },
  modal: {
    background: "#fff",
    padding: "20px",
    borderRadius: "10px",
    width: "320px",
    textAlign: "center",
  },
  templateBtn: {
    padding: "12px",
    margin: "8px 0",
    width: "100%",
    borderRadius: "6px",
    background: "#f0f0f0",
    cursor: "pointer",
    border: "1px solid #ccc",
    fontWeight: "600",
  },
  closeBtn: {
    marginTop: "10px",
    padding: "10px",
    background: "#ddd",
    borderRadius: "6px",
    cursor: "pointer",
  },
};

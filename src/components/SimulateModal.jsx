import React from "react";

export default function SimulateModal({ visible, logs, onClose }) {
  if (!visible) return null;

  return (
    <div className="modalOverlay">
      <div className="modalBox">
        <h2>Workflow Simulation</h2>

        <div className="logsContainer">
          {logs.length === 0 && <p>No logs yet</p>}

          {logs.map((log, i) => (
            <div
              key={i}
              style={{
                padding: "6px 0",
                color: log.type === "error" ? "red" : "#333",
                fontWeight: log.type === "error" ? "bold" : "normal",
              }}
            >
              {log.text}
            </div>
          ))}
        </div>

        <button className="smallBtn" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}

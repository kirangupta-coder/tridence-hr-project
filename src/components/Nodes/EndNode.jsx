import React from "react";

import { Handle, Position } from "reactflow";

export default function EndNode({ data }) {
  return (
    <div
      style={{
        padding: 14,
        borderRadius: 14,
        background: "#E8F5E9",
        border: "2px solid #A5D6A7",
        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
        minWidth: 180,
        position: "relative",
      }}
    >
      <div style={{ fontSize: 12, color: "#2E7D32", fontWeight: 600 }}>
        🔚 End
      </div>

      <div style={{ fontSize: 16, fontWeight: 700, marginTop: 6 }}>
        {data?.message || "End"}
      </div>

      <Handle
        type="target"
        position={Position.Left}
        style={{ background: "#2E7D32" }}
      />
    </div>
  );
}

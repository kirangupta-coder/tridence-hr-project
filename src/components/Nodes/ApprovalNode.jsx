import React from "react";

import { Handle, Position } from "reactflow";

export default function ApprovalNode({ data }) {
  return (
    <div
      style={{
        padding: 14,
        borderRadius: 14,
        background: "#E3F2FD",
        border: "2px solid #64B5F6",
        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
        minWidth: 220,
        position: "relative",
      }}
    >
      <div style={{ fontSize: 12, color: "#1E88E5", fontWeight: 600 }}>
        ✔ Approval
      </div>

      <div style={{ fontSize: 16, fontWeight: 700, marginTop: 6 }}>
        {data?.title}
      </div>

      <div style={{ fontSize: 13, marginTop: 4, opacity: 0.7 }}>
        Role: {data?.role}
      </div>

      <Handle
        type="target"
        position={Position.Left}
        style={{ background: "#1E88E5" }}
      />

      <Handle
        type="source"
        position={Position.Right}
        style={{ background: "#1E88E5" }}
      />
    </div>
  );
}

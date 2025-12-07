import React from "react";

import { Handle, Position } from "reactflow";

export default function StartNode({ data }) {
  return (
    <div
      style={{
        padding: "14px 18px",
        borderRadius: "14px",
        background: "#E3F2FD",
        border: "2px solid #90CAF9",
        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
        minWidth: 180,
        position: "relative",
      }}
    >
      <div style={{ fontSize: 12, color: "#1976D2", fontWeight: 600 }}>
        ● Start Node
      </div>

      <div style={{ fontSize: 16, marginTop: 6, fontWeight: 700 }}>
        {data?.title}
      </div>

      <Handle
        type="source"
        position={Position.Right}
        style={{ background: "#1976D2" }}
      />
    </div>
  );
}

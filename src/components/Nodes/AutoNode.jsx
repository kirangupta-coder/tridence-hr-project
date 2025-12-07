import React from "react";

import { Handle, Position } from "reactflow";

export default function AutoNode({ data }) {
  return (
    <div
      style={{
        padding: 14,
        borderRadius: 14,
        background: "#F3E5F5",
        border: "2px solid #CE93D8",
        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
        minWidth: 200,
        position: "relative",
      }}
    >
      <div style={{ fontSize: 12, color: "#8E24AA", fontWeight: 600 }}>
        ⚙ Automated
      </div>

      <div style={{ fontSize: 16, fontWeight: 700, marginTop: 6 }}>
        {data?.title}
      </div>

      <Handle
        type="target"
        position={Position.Left}
        style={{ background: "#8E24AA" }}
      />

      <Handle
        type="source"
        position={Position.Right}
        style={{ background: "#8E24AA" }}
      />
    </div>
  );
}

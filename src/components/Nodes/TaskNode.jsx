import React from "react";
import { Handle, Position } from "reactflow";

export default function TaskNode({ data }) {
  return (
    <div
      style={{
        padding: "14px 18px",
        borderRadius: "14px",
        background: "#FFF8E1",
        border: "2px solid #FFECB3",
        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
        minWidth: 200,
        position: "relative",
      }}
    >
      <div style={{ fontSize: 12, color: "#FF9800", fontWeight: 600 }}>
        📝 Task
      </div>

      <div style={{ fontSize: 16, fontWeight: 700, marginTop: 6 }}>
        {data?.title}
      </div>

      <Handle
        type="target"
        position={Position.Left}
        style={{ background: "#FF9800" }}
      />

      <Handle
        type="source"
        position={Position.Right}
        style={{ background: "#FF9800" }}
      />
    </div>
  );
}

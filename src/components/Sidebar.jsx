import React from "react";
export default function Sidebar({ onDragStart }) {
  const nodes = [
    { type: "start", label: "Start" },
    { type: "task", label: "Task" },
    { type: "approval", label: "Approval" },
    { type: "auto", label: "Automated" },
    { type: "end", label: "End" },
  ];

  return (
    <aside className="sidebar">
      <h3>Palette</h3>

      {nodes.map((n) => (
        <div
          key={n.type}
          className="nodeCard"
          draggable
          onDragStart={(e) => onDragStart(e, n.type)}
        >
          {n.label}
        </div>
      ))}
    </aside>
  );
}

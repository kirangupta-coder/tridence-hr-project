import React, { useEffect, useState } from "react";
import { simulateWorkflow } from "../apis/simulate";
import { serializeFlow } from "../utils/graphUtils";
import { getAutomations } from "../apis/automations";

export default function NodeFormPanel({ selected, flow }) {
  const [nodeData, setNodeData] = useState(null);
  const [logs, setLogs] = useState([]);
  const [actions, setActions] = useState([]);

  useEffect(() => {
    async function load() {
      const data = await getAutomations();
      setActions(data);
    }
    load();
  }, []);

  useEffect(() => {
    if (selected) {
      setNodeData({ ...selected.data });
    } else {
      setNodeData(null);
    }
  }, [selected]);

  const updateField = (key, value) => {
    setNodeData((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const updateParam = (key, value) => {
    setNodeData((prev) => ({
      ...prev,
      params: {
        ...prev?.params,
        [key]: value,
      },
    }));
  };

  const saveChanges = () => {
    if (!flow || !selected) return;

    flow.setNodes((nds) =>
      nds.map((n) =>
        n.id === selected.id ? { ...n, data: { ...nodeData } } : n
      )
    );
  };

  const runSimulation = async () => {
    if (!flow) return;
    const wf = serializeFlow(flow);
    const result = await simulateWorkflow(wf);
    setLogs(result.logs);
  };

  if (!selected) {
    return (
      <aside className="panel">
        <h3>No Node Selected</h3>
        <p>Select a node on the canvas to edit</p>
      </aside>
    );
  }

  const selectedAction = actions.find((a) => a.id === nodeData?.action);

  return (
    <aside className="panel">
      <h3>Node Inspector</h3>

      <label>Title</label>
      <input
        className="input"
        value={nodeData?.title || ""}
        onChange={(e) => updateField("title", e.target.value)}
      />

      {selected.type === "task" && (
        <>
          <label>Description</label>
          <input
            className="input"
            value={nodeData?.description || ""}
            onChange={(e) => updateField("description", e.target.value)}
          />

          <label>Assignee</label>
          <input
            className="input"
            value={nodeData?.assignee || ""}
            onChange={(e) => updateField("assignee", e.target.value)}
          />

          <label>Due Date</label>
          <input
            type="date"
            className="input"
            value={nodeData?.dueDate || ""}
            onChange={(e) => updateField("dueDate", e.target.value)}
          />
        </>
      )}

      {selected.type === "approval" && (
        <>
          <label>Approver Role</label>
          <input
            className="input"
            value={nodeData?.role || ""}
            onChange={(e) => updateField("role", e.target.value)}
          />

          <label>Auto-Approve Threshold</label>
          <input
            className="input"
            type="number"
            value={nodeData?.threshold || ""}
            onChange={(e) => updateField("threshold", e.target.value)}
          />
        </>
      )}

      {selected.type === "auto" && (
        <>
          <label>Action</label>
          <select
            className="input"
            value={nodeData?.action || ""}
            onChange={(e) => updateField("action", e.target.value)}
          >
            <option value="">Select Automation</option>

            {actions.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label}
              </option>
            ))}
          </select>

          {selectedAction &&
            selectedAction.params.map((p) => (
              <div key={p}>
                <label>{p}</label>
                <input
                  className="input"
                  value={nodeData?.params?.[p] || ""}
                  onChange={(e) => updateParam(p, e.target.value)}
                />
              </div>
            ))}
        </>
      )}

      {selected.type === "end" && (
        <>
          <label>End Message</label>
          <input
            className="input"
            value={nodeData?.message || ""}
            onChange={(e) => updateField("message", e.target.value)}
          />

          <label>
            <input
              type="checkbox"
              checked={!!nodeData?.summary}
              onChange={(e) => updateField("summary", e.target.checked)}
            />
            Show Summary
          </label>
        </>
      )}

      <button className="btnPrimary" onClick={saveChanges}>
        Save
      </button>

      <button className="smallBtn" onClick={runSimulation}>
        Simulate Workflow
      </button>

      <div className="logsBox">
        {logs.map((log, i) => (
          <div
            key={i}
            style={{ color: log.type === "error" ? "red" : "black" }}
          >
            {log.text}
          </div>
        ))}
      </div>
    </aside>
  );
}

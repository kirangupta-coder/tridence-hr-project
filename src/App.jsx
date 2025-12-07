import React, { useState } from "react";
import CanvasPanel from "./components/CanvasPanel";
import NodeFormPanel from "./components/NodeFormPanel";
import Sidebar from "./components/Sidebar";
import TemplatesModal from "./components/TemplatesModal";
import SimulateModal from "./components/SimulateModal";
import { simulateWorkflow } from "./apis/simulate";
import { serializeFlow } from "./utils/graphUtils";
import { validateWorkflow } from "./utils/graphUtils";

export default function App() {
  const [selectedNode, setSelectedNode] = useState(null);
  const [flowInstance, setFlowInstance] = useState(null);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showSimulate, setShowSimulate] = useState(false);
  const [simLogs, setSimLogs] = useState([]);

  window.__OPEN_TEMPLATES = () => setShowTemplates(true);

  const loadTemplate = (template) => {
    if (!flowInstance) return;

    let nodes = [];
    let edges = [];

    if (template === "onboarding") {
      nodes = [
        {
          id: "s1",
          type: "start",
          data: { title: "Start Onboarding" },
        },
        {
          id: "t1",
          type: "task",
          data: {
            title: "Collect Documents",
            description: "Collect PAN, Aadhaar, Bank Details",
            assignee: "HR Team",
            dueDate: "",
          },
        },
        {
          id: "a1",
          type: "approval",
          data: { title: "Manager Approval", role: "Manager", threshold: 80 },
        },
        {
          id: "auto1",
          type: "auto",
          data: {
            title: "Send Welcome Email",
            action: "send_email",
            params: { to: "", subject: "" },
          },
        },
        {
          id: "e1",
          type: "end",
          data: { title: "Complete", message: "Onboarding Completed" },
        },
      ];

      edges = [
        { id: "e1", source: "s1", target: "t1" },
        { id: "e2", source: "t1", target: "a1" },
        { id: "e3", source: "a1", target: "auto1" },
        { id: "e4", source: "auto1", target: "e1" },
      ];
    }

    if (template === "leave") {
      nodes = [
        {
          id: "s1",
          type: "start",
          data: { title: "Start Leave Request" },
        },
        {
          id: "t1",
          type: "task",
          data: {
            title: "Submit Leave Form",
            assignee: "Employee",
            description: "",
            dueDate: "",
          },
        },
        {
          id: "a1",
          type: "approval",
          data: { title: "Manager Approval", role: "Manager", threshold: 70 },
        },
        {
          id: "e1",
          type: "end",
          data: { message: "Leave Approved" },
        },
      ];

      edges = [
        { id: "e1", source: "s1", target: "t1" },
        { id: "e2", source: "t1", target: "a1" },
        { id: "e3", source: "a1", target: "e1" },
      ];
    }

    if (template === "document") {
      nodes = [
        {
          id: "s1",
          type: "start",
          data: { title: "Start Verification" },
        },
        {
          id: "t1",
          type: "task",
          data: {
            title: "Upload Documents",
            description: "User must upload all required proof",
          },
        },
        {
          id: "auto1",
          type: "auto",
          data: {
            title: "AI Verify Documents",
            action: "ai_verify",
            params: { confidence: "80" },
          },
        },
        {
          id: "e1",
          type: "end",
          data: { message: "Verification Complete" },
        },
      ];

      edges = [
        { id: "e1", source: "s1", target: "t1" },
        { id: "e2", source: "t1", target: "auto1" },
        { id: "e3", source: "auto1", target: "e1" },
      ];
    }

    nodes = nodes.map((n, index) => ({
      ...n,
      position: n.position || { x: 100 * index, y: 50 },
    }));

    flowInstance.setNodes(nodes);
    flowInstance.setEdges(edges);

    setShowTemplates(false);
    setSelectedNode(null);

    setTimeout(() => {
      if (window.__LAYOUT_NODES) window.__LAYOUT_NODES();
    }, 200);
  };

  const onDragStart = (e, type) => {
    e.dataTransfer.setData("application/reactflow", type);
    e.dataTransfer.effectAllowed = "move";
  };

  const exportWorkflow = () => {
    if (!flowInstance) return;

    const data = flowInstance.toObject();
    const json = JSON.stringify(data, null, 2);

    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "workflow.json";
    a.click();
  };

  const importWorkflow = (e) => {
    const file = e.target.files[0];
    if (!file || !flowInstance) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const wf = JSON.parse(reader.result);

        flowInstance.setNodes(wf.nodes || []);
        flowInstance.setEdges(wf.edges || []);
      } catch (err) {
        alert("Invalid workflow file");
      }
    };

    reader.readAsText(file);
  };

  const simulate = async () => {
    if (!flowInstance) return;

    const flow = flowInstance.toObject();
    const nodes = flow.nodes;
    const edges = flow.edges;

    const validationErrors = validateWorkflow(nodes, edges);

    if (validationErrors.length > 0) {
      setSimLogs(validationErrors.map((msg) => ({ type: "error", text: msg })));
      setShowSimulate(true);
      return;
    }

    const result = await simulateWorkflow(serializeFlow(flowInstance));
    setSimLogs(result.logs || []);
    setShowSimulate(true);
  };

  return (
    <div className="app">
      <Sidebar onDragStart={onDragStart} />

      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <div
          style={{
            padding: "10px",
            background: "#fff",
            borderBottom: "1px solid #ddd",
            display: "flex",
            gap: "10px",
          }}
        >
          <button className="smallBtn" onClick={exportWorkflow}>
            Export Workflow
          </button>

          <label className="smallBtn" style={{ cursor: "pointer" }}>
            Import Workflow
            <input
              type="file"
              accept="application/json"
              onChange={importWorkflow}
              style={{ display: "none" }}
            />
          </label>

          <button className="smallBtn" onClick={() => flowInstance.fitView()}>
            Fit View
          </button>

          <button
            className="smallBtn"
            onClick={() => window.__LAYOUT_NODES && window.__LAYOUT_NODES()}
          >
            Auto Layout
          </button>

          <button
            className="smallBtn"
            onClick={() => window.__OPEN_TEMPLATES()}
          >
            Templates
          </button>

          <button className="smallBtn" onClick={simulate}>
            Run Simulation
          </button>

          <button className="smallBtn" onClick={() => window.__UNDO?.()}>
            ⮌ Undo
          </button>

          <button className="smallBtn" onClick={() => window.__REDO?.()}>
            ⮉ Redo
          </button>

          <button
            className="smallBtn"
            onClick={() => window.__DELETE_SELECTED?.()}
          >
            🗑 Delete
          </button>
        </div>

        <CanvasPanel
          onSelectNode={setSelectedNode}
          setFlowInstance={(inst) => {
            setFlowInstance(inst);
            window.__FLOW__ = inst;
          }}
        />
      </div>

      <NodeFormPanel selected={selectedNode} flow={flowInstance} />
      <TemplatesModal
        visible={showTemplates}
        onClose={() => setShowTemplates(false)}
        onSelect={(template) => loadTemplate(template)}
      />
      <SimulateModal
        visible={showSimulate}
        logs={simLogs}
        onClose={() => setShowSimulate(false)}
      />
    </div>
  );
}

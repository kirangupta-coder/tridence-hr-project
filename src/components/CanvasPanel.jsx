import React, { useState, useRef, useCallback, useEffect } from "react";
import ReactFlow, {
  addEdge,
  Background,
  Controls,
  MiniMap,
  applyNodeChanges,
  applyEdgeChanges,
} from "reactflow";

import StartNode from "./Nodes/StartNode";
import TaskNode from "./Nodes/TaskNode";
import ApprovalNode from "./Nodes/ApprovalNode";
import AutoNode from "./Nodes/AutoNode";
import EndNode from "./Nodes/EndNode";

import { validateWorkflow } from "../utils/graphUtils";
import { getLayoutedElements } from "../utils/autoLayout";

const nodeTypes = {
  start: StartNode,
  task: TaskNode,
  approval: ApprovalNode,
  auto: AutoNode,
  end: EndNode,
};

export default function CanvasPanel({ onSelectNode, setFlowInstance }) {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [errors, setErrors] = useState({});

  const [selectedNodes, setSelectedNodes] = useState([]);
  const [selectedEdges, setSelectedEdges] = useState([]);

  const [hoverTooltip, setHoverTooltip] = useState(null);

  const [contextMenu, setContextMenu] = useState(null);

  const [confirmDelete, setConfirmDelete] = useState(null);

  const undoStack = useRef([]);
  const redoStack = useRef([]);
  const performingUndoRedo = useRef(false);

  const wrapperRef = useRef(null);
  const idRef = useRef(1);
  const flowRef = useRef(null);

  const onInit = (instance) => {
    setFlowInstance(instance);
    flowRef.current = instance;
  };

  const pushHistory = useCallback(() => {
    if (performingUndoRedo.current) return;

    undoStack.current.push({
      nodes: JSON.parse(JSON.stringify(nodes)),
      edges: JSON.parse(JSON.stringify(edges)),
    });

    if (undoStack.current.length > 60) undoStack.current.shift();

    redoStack.current = [];
  }, [nodes, edges]);

  useEffect(() => {
    undoStack.current = [
      {
        nodes: JSON.parse(JSON.stringify(nodes)),
        edges: JSON.parse(JSON.stringify(edges)),
      },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    pushHistory();
    setErrors(validateWorkflow(nodes, edges) || {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodes, edges]);

  const undo = useCallback(() => {
    if (undoStack.current.length <= 1) return;
    performingUndoRedo.current = true;
    const current = undoStack.current.pop();
    const prev = undoStack.current[undoStack.current.length - 1];

    redoStack.current.push({
      nodes: JSON.parse(JSON.stringify(current.nodes || [])),
      edges: JSON.parse(JSON.stringify(current.edges || [])),
    });
    setNodes(prev.nodes || []);
    setEdges(prev.edges || []);
    setSelectedNodes([]);
    setSelectedEdges([]);
    onSelectNode && onSelectNode(null);
    setTimeout(() => {
      performingUndoRedo.current = false;
    }, 50);
  }, [onSelectNode]);

  const redo = useCallback(() => {
    if (redoStack.current.length === 0) return;
    performingUndoRedo.current = true;
    const next = redoStack.current.pop();

    undoStack.current.push({
      nodes: JSON.parse(JSON.stringify(next.nodes || [])),
      edges: JSON.parse(JSON.stringify(next.edges || [])),
    });
    setNodes(next.nodes || []);
    setEdges(next.edges || []);
    setSelectedNodes([]);
    setSelectedEdges([]);
    onSelectNode && onSelectNode(null);
    setTimeout(() => {
      performingUndoRedo.current = false;
    }, 50);
  }, [onSelectNode]);

  const onSelectionChange = useCallback(
    ({ nodes: selNodes = [], edges: selEdges = [] }) => {
      setSelectedNodes(selNodes.map((n) => n.id));
      setSelectedEdges(selEdges.map((e) => e.id));
      if (selNodes.length === 1) onSelectNode && onSelectNode(selNodes[0]);
      else onSelectNode && onSelectNode(null);
    },
    [onSelectNode]
  );

  const requestDeleteSelected = useCallback(() => {
    if (selectedNodes.length === 0 && selectedEdges.length === 0) return;
    setConfirmDelete({ type: "multiple" });
  }, [selectedNodes, selectedEdges]);

  const performDeleteSelected = useCallback(() => {
    setNodes((nds) => nds.filter((n) => !selectedNodes.includes(n.id)));
    setEdges((eds) =>
      eds.filter(
        (e) =>
          !selectedEdges.includes(e.id) &&
          !selectedNodes.includes(e.source) &&
          !selectedNodes.includes(e.target)
      )
    );
    setSelectedNodes([]);
    setSelectedEdges([]);
    onSelectNode && onSelectNode(null);
  }, [selectedNodes, selectedEdges, onSelectNode]);

  const onNodeContextMenu = (event, node) => {
    event.preventDefault();
    setContextMenu({
      node,
      x: event.clientX,
      y: event.clientY,
    });
  };

  const closeContextMenu = () => setContextMenu(null);

  const handleContextDelete = () => {
    if (!contextMenu) return;

    setConfirmDelete({ type: "node", nodeId: contextMenu.node.id });
    closeContextMenu();
  };

  const handleContextDuplicate = () => {
    if (!contextMenu) return;
    const node = contextMenu.node;
    const newId = `node_${idRef.current++}`;
    const copy = {
      ...JSON.parse(JSON.stringify(node)),
      id: newId,
      position: {
        x: (node.position?.x || 0) + 40,
        y: (node.position?.y || 0) + 40,
      },
      data: {
        ...(node.data || {}),
        title: `${node.data?.title || "Copy"} (copy)`,
      },
    };

    setNodes((nds) => [...nds, copy]);

    setEdges((eds) => {
      const added = [];
      eds.forEach((e) => {
        if (e.source === node.id) {
          added.push({
            ...e,
            id: `${e.id}_copy_${newId}`,
            source: newId,
            target: e.target,
          });
        }
      });
      return [...eds, ...added];
    });

    closeContextMenu();
  };

  const handleContextEdit = () => {
    if (!contextMenu) return;
    onSelectNode && onSelectNode(contextMenu.node);
    closeContextMenu();
  };

  useEffect(() => {
    const handler = (e) => {
      const active = document.activeElement?.tagName;
      if (
        active === "INPUT" ||
        active === "TEXTAREA" ||
        document.activeElement?.isContentEditable
      )
        return;

      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        requestDeleteSelected();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
        return;
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [requestDeleteSelected, undo, redo]);

  const onConnect = useCallback(
    (params) =>
      setEdges((eds) => {
        const newEdges = addEdge(params, eds);
        setErrors(validateWorkflow(nodes, newEdges));
        return newEdges;
      }),
    [nodes]
  );

  const onNodesChange = useCallback(
    (changes) =>
      setNodes((nds) => {
        const newNodes = applyNodeChanges(changes, nds);
        setErrors(validateWorkflow(newNodes, edges));
        return newNodes;
      }),
    [edges]
  );

  const onEdgesChange = useCallback(
    (changes) =>
      setEdges((eds) => {
        const newEdges = applyEdgeChanges(changes, eds);
        setErrors(validateWorkflow(nodes, newEdges));
        return newEdges;
      }),
    [nodes]
  );

  const onDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const onDrop = (e) => {
    e.preventDefault();
    const type = e.dataTransfer.getData("application/reactflow");
    if (!type) return;
    const bounds = wrapperRef.current.getBoundingClientRect();

    const position = {
      x: e.clientX - bounds.left,
      y: e.clientY - bounds.top,
    };

    const newNode = {
      id: `node_${idRef.current++}`,
      type,
      position,
      data: { title: `${type} node`, type },
    };

    setNodes((nds) => [...nds, newNode]);
  };

  const onNodeMouseEnter = (event, node) => {
    const errText = errors?.[node.id];
    setHoverTooltip({
      id: node.id,
      x: event.clientX,
      y: event.clientY,
      text: errText ? errText : "OK",
      isError: !!errText,
    });
  };
  const onNodeMouseLeave = () => setHoverTooltip(null);

  window.__LAYOUT_NODES = () => {
    const { nodes: layouted } = getLayoutedElements(nodes, edges, "TB");

    const normalized = layouted.map((n, i) => ({
      ...n,
      position: n.position || { x: 120 * i, y: 60 },
    }));
    setNodes([...normalized]);
    setTimeout(() => flowRef.current?.fitView?.(), 80);
  };

  useEffect(() => {
    window.__UNDO = undo;
    window.__REDO = redo;
    window.__DELETE_SELECTED = () => requestDeleteSelected();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [undo, redo, requestDeleteSelected]);

  const coloredNodes = nodes.map((n) => ({
    ...n,
    data: { ...n.data, _validationError: errors[n.id] },
    style: {
      border: errors[n.id] ? "2px solid #e74c3c" : "2px solid #2ecc71",
      borderRadius: 12,
      background: "#fff",
      padding: 8,
      boxShadow: "0 2px 6px rgba(0,0,0,0.06)",
    },
    selectable: true,
  }));

  return (
    <div
      className="canvasWrap"
      style={{ position: "relative", height: "100vh" }}
    >
      <div
        className="reactflow-wrapper"
        ref={wrapperRef}
        onDrop={onDrop}
        onDragOver={onDragOver}
        style={{ width: "100%", height: "100%" }}
      >
        <ReactFlow
          nodes={coloredNodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onInit={onInit}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onSelectionChange={onSelectionChange}
          onNodeMouseEnter={onNodeMouseEnter}
          onNodeMouseLeave={onNodeMouseLeave}
          onNodeContextMenu={onNodeContextMenu}
          fitView
          nodesDraggable
          nodesConnectable
          elementsSelectable
          connectionLineType="bezier"
        >
          <Background gap={16} color="#e6e9ee" />
          <MiniMap />
          <Controls />
        </ReactFlow>
      </div>

      {hoverTooltip && (
        <div
          className="validationTooltip"
          style={{
            position: "fixed",
            top: hoverTooltip.y + 12,
            left: hoverTooltip.x + 12,
            zIndex: 9999,
            pointerEvents: "none",
            background: hoverTooltip.isError ? "#fff6f6" : "#f0fff4",
            color: hoverTooltip.isError ? "#b52b2b" : "#2e7d32",
            border: hoverTooltip.isError
              ? "1px solid #f2c7c7"
              : "1px solid #c8e6c9",
            padding: "8px 10px",
            borderRadius: "6px",
            fontSize: "13px",
            maxWidth: "240px",
            boxShadow: "0 6px 18px rgba(0,0,0,0.06)",
          }}
        >
          {hoverTooltip.text}
        </div>
      )}

      {contextMenu && (
        <div
          className="nodeContextMenu"
          style={{
            position: "fixed",
            top: contextMenu.y,
            left: contextMenu.x,
            zIndex: 10000,
            background: "#fff",
            borderRadius: 8,
            border: "1px solid #ddd",
            boxShadow: "0 6px 24px rgba(0,0,0,0.12)",
            overflow: "hidden",
          }}
          onMouseLeave={closeContextMenu}
        >
          <div
            className="contextItem"
            onClick={handleContextEdit}
            style={{ padding: 10, cursor: "pointer" }}
          >
            ✏️ Edit
          </div>
          <div
            className="contextItem"
            onClick={handleContextDuplicate}
            style={{ padding: 10, cursor: "pointer" }}
          >
            📄 Duplicate
          </div>
          <div
            className="contextItem"
            onClick={handleContextDelete}
            style={{ padding: 10, cursor: "pointer", color: "#b52b2b" }}
          >
            🗑 Delete
          </div>
        </div>
      )}

      {confirmDelete && (
        <div
          className="confirmOverlay"
          style={{
            position: "fixed",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(0,0,0,0.4)",
            zIndex: 11000,
          }}
        >
          <div
            style={{
              background: "#fff",
              padding: 18,
              borderRadius: 10,
              width: 320,
              boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
            }}
          >
            <h3 style={{ margin: 0, marginBottom: 8 }}>Confirm Delete</h3>
            <p style={{ margin: 0 }}>
              {confirmDelete.type === "node"
                ? "Delete this node?"
                : "Delete selected nodes and edges?"}
            </p>
            <div
              style={{
                display: "flex",
                gap: 8,
                marginTop: 14,
                justifyContent: "flex-end",
              }}
            >
              <button
                className="smallBtn"
                onClick={() => setConfirmDelete(null)}
              >
                Cancel
              </button>
              <button
                className="btnPrimary"
                onClick={() => {
                  if (confirmDelete.type === "node") {
                    const id = confirmDelete.nodeId;
                    setNodes((nds) => nds.filter((n) => n.id !== id));
                    setEdges((eds) =>
                      eds.filter((e) => e.source !== id && e.target !== id)
                    );
                    setSelectedNodes([]);
                    setSelectedEdges([]);
                    onSelectNode && onSelectNode(null);
                  } else {
                    performDeleteSelected();
                  }
                  setConfirmDelete(null);
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

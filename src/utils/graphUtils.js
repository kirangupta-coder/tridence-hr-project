export function serializeFlow(flowInstance) {
  if (!flowInstance) return { nodes: [], edges: [] };

  const flow = flowInstance.toObject();

  const nodes = flow.nodes.map((n) => ({
    id: n.id,
    type: n.type || n.data?.type,
    position: n.position,
    data: n.data,
  }));

  const edges = flow.edges.map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
  }));

  return { nodes, edges };
}

export function validateWorkflow(nodes, edges) {
  const errors = [];

  if (!nodes || !edges) return errors;

  const startNodes = nodes.filter((n) => n.type === "start");
  const endNodes = nodes.filter((n) => n.type === "end");

  if (startNodes.length === 0) {
    errors.push("Workflow must contain a Start node.");
  } else if (startNodes.length > 1) {
    errors.push("Workflow can contain only ONE Start node.");
  }

  if (endNodes.length === 0) {
    errors.push("Workflow must contain an End node.");
  }

  nodes.forEach((node) => {
    const outgoing = edges.filter((e) => e.source === node.id);
    const incoming = edges.filter((e) => e.target === node.id);

    if (node.type === "start" && incoming.length > 0) {
      errors.push(`Start node "${node.id}" cannot have incoming connections.`);
    }

    if (node.type === "end" && outgoing.length > 0) {
      errors.push(`End node "${node.id}" cannot have outgoing connections.`);
    }

    if (node.type !== "start" && incoming.length === 0) {
      errors.push(
        `Node "${node.data?.title || node.id}" has no incoming connection.`
      );
    }

    if (node.type !== "end" && outgoing.length === 0) {
      errors.push(
        `Node "${node.data?.title || node.id}" has no outgoing connection.`
      );
    }
  });

  return errors;
}

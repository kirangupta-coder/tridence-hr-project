export function simulateWorkflow(workflow) {
  const nodes = new Map(workflow.nodes.map((n) => [n.id, n]));
  const edges = workflow.edges;

  const outMap = new Map();
  edges.forEach((e) => {
    if (!outMap.has(e.source)) outMap.set(e.source, []);
    outMap.get(e.source).push(e.target);
  });

  const start = workflow.nodes.find((n) => n.type === "start");

  const logs = [];
  const visited = new Set();

  function walk(id) {
    if (visited.has(id)) {
      logs.push({
        type: "error",
        text: `Cycle detected at ${id}`,
      });
      return;
    }

    visited.add(id);

    const n = nodes.get(id);
    logs.push({
      type: "step",
      text: `Executing ${n.type.toUpperCase()} → ${n.data?.title || id}`,
    });

    const next = outMap.get(id) || [];
    next.forEach((child) => walk(child));
  }

  if (!start) {
    return Promise.resolve({
      ok: false,
      logs: [{ type: "error", text: "Start node not found" }],
    });
  }

  walk(start.id);

  return Promise.resolve({ ok: true, logs });
}

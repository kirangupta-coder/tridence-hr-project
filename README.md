🏗 Architecture
Folder Structure
src/
├─ components/
│ ├─ CanvasPanel.jsx
│ ├─ NodeFormPanel.jsx
│ ├─ Sidebar.jsx
│ ├─ TemplatesModal.jsx
│ └─ Nodes/
│ ├─ StartNode.jsx
│ ├─ TaskNode.jsx
│ ├─ ApprovalNode.jsx
│ ├─ AutoNode.jsx
│ └─ EndNode.jsx
├─ apis/
│ ├─ automations.js
│ └─ simulate.js
├─ utils/
│ ├─ graphUtils.js
│ ├─ autoLayout.js
│ └─ templates.js
├─ App.jsx
├─ main.jsx
└─ styles.css

Architecture Highlights

Clear separation of UI, node logic, and graph utilities

Mock API abstraction layer

Modular and easily extendable

Clean component composition

Scalable state handling (no global context required)

A visual workflow builder that allows HR teams to design, configure, and simulate internal processes such as employee onboarding, leave approval, and document verification.

This prototype showcases React, ReactFlow, graph-based validation, node configuration, workflow simulation, and scalable front-end architecture.

- Features
- Workflow Canvas
  -Drag & drop nodes from sidebar
  -Connect nodes visually
  -Select, edit, duplicate, or delete nodes
  -Undo / Redo (Ctrl + Z / Ctrl + Y)
  -Right-click context menu
  -Auto Layout (Dagre-based)
  -Fit View
  -Hover validation tooltips (green = OK, red = error)

Real-time workflow validation:

-Only one Start node

-Start cannot have incoming edges

-End cannot have outgoing edges

- Node Types -Start Node #Title #Optional metadata key-value pairs
  -Task Node -Title #Description #Assignee #Due Date #Optional custom fields

-Approval Node -Approver role #Auto-approve threshold

-Automated Node #Select system action from /automations API #Dynamic parameters auto-render based on the action

-End Node #Completion message

Summary toggle

Node Inspector Panel

Whenever a node is selected, a dynamic form appears:

Editable fields per node type

Controlled form inputs

Auto-save to ReactFlow graph

Displays workflow simulation logs

Mock APIs
/automations

Returns available system actions, for example:

[
{ "id": "send_email", "label": "Send Email", "params": ["to", "subject"] },
{ "id": "generate_doc", "label": "Generate Document", "params": ["template", "recipient"] },
{ "id": "ai_verify", "label": "AI Verification", "params": ["file"] }
]

/simulate

Receives serialized workflow

Validates structure

Simulates execution step-by-step

Returns logs shown in the UI

🧪 Workflow Simulation Panel

Serializes full graph using serializeFlow()

Runs through workflow in execution order

Shows success/error log entries

Highlights problems visually

⭐ Additional Enhancements (Beyond Requirements)

✔ Undo / Redo Engine
✔ Right-click context menu
✔ Delete confirmation modal
✔ Workflow templates:

Onboarding

Leave Request

Document Verification
✔ Export / Import workflow JSON
✔ Duplicate node + duplicate outgoing edges
✔ Clean UI theme + animations
✔ Node-level validation indicators

Getting Started
Install Dependencies
npm install

Start Dev Server
npm run dev

Open:
http://localhost:5173

Build for Production
npm run build

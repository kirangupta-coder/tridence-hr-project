import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./style.css";
import "reactflow/dist/style.css";

const root = createRoot(document.getElementById("root"));
root.render(<App />);

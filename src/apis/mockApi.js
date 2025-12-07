export function fetchAutomatedActions() {
  return Promise.resolve([
    { id: "send_email", label: "Send Email", params: ["to", "subject"] },
    {
      id: "generate_document",
      label: "Generate Document",
      params: ["template"],
    },
    { id: "notify_hr", label: "Notify HR", params: ["employeeId"] },
  ]);
}

// GET /automations mock

export async function getAutomations() {
  // simulate network delay
  await new Promise((res) => setTimeout(res, 300));

  return [
    {
      id: "send_email",
      label: "Send Email",
      params: ["to", "subject"],
    },
    {
      id: "generate_doc",
      label: "Generate Document",
      params: ["template", "recipient"],
    },
    {
      id: "notify_slack",
      label: "Notify Slack",
      params: ["channel", "message"],
    },
  ];
}

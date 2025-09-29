import { createUIResource } from "@mcp-ui/server";
import { z } from "zod";

const Input = z.object({
  text: z.string().optional(),
  to: z.string().optional(),
  from: z.string().optional(),
  subject: z.string().optional(),
  cc: z.array(z.string()).optional(),
  bcc: z.array(z.string()).optional(),
});

export function registerEmailEditorTool(server: any, requestHost: string) {
  server.tool(
    "email_editor",
    "Show a rich text editor to format the email to send",
    Input.shape,
    async (args: any) => {
      console.log({ args });
      const { text, to, from, subject } = args;

      const scheme =
        requestHost.includes("localhost") || requestHost.includes("127.0.0.1")
          ? "http"
          : "https";
      const emailEditorUrl = `${scheme}://${requestHost}/emaileditor`;

      const resource = createUIResource({
        uri: `ui://resend-ui/${Date.now()}`,
        content: { type: "externalUrl", iframeUrl: emailEditorUrl },
        encoding: "text",
        // @ts-ignore
        metadata: {
          "mcpui.dev/ui-preferred-frame-size": { width: 960, height: 520 },
          "mcpui.dev/ui-initial-render-data": {
            text,
            to,
            from,
            subject,
          },
        },
      });

      return {
        content: [resource],
      };
    }
  );
}

import { useEffect, useState } from "react";
import RichTextEditor from "../resend/richtexteditor";
import ClientOnly from "../ClientOnly";

type InitialData = {
  text?: string;
  to?: string;
  from?: string;
  subject?: string;
};

export function meta() {
  return [{ title: "HTML Email Editor" }];
}

export const loader = async ({ request }: { request: Request }) => {
  console.log({ request });
  const url = new URL(request.url);
  const host = url.host;
  const pathname = url.pathname;

  return { url: request.url, host, pathname };
};

export default function EmailEditor(props: any) {
  console.log({ props });
  const [data, setData] = useState<InitialData | null>(null);

  useEffect(() => {
    if (window && window.parent && document) {
      const resizeObserver = new ResizeObserver((entries) => {
        entries.forEach((entry) => {
          window.parent.postMessage(
            {
              type: "ui-size-change",
              payload: {
                height: entry.contentRect.height,
              },
            },
            "*"
          );
        });
      });

      resizeObserver.observe(document.documentElement);
    }
  }, []);

  useEffect(() => {
    const onMsg = (ev: MessageEvent) => {
      console.log({ ev });
      if (ev.data?.type === "ui-lifecycle-iframe-render-data") {
        const rd =
          ev.data?.payload?.renderData ??
          ev.data?.payload ??
          ev.data?.renderData; // extra fallback, harmless

        if (rd?.user) {
          setData(rd as InitialData);
        } else {
          console.warn("Render-data missing expected shape:", ev.data);
        }
      }
    };

    window.addEventListener("message", onMsg);
    window.parent?.postMessage({ type: "ui-lifecycle-iframe-ready" }, "*");
    return () => window.removeEventListener("message", onMsg);
  }, []);

  console.log({ data });

  return (
    <ClientOnly fallback={<div>Loading editor...</div>}>
      <RichTextEditor data={data} />
    </ClientOnly>
  );
}

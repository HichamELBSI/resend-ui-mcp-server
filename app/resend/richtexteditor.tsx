import { ChangeEvent, ChangeEventHandler, useEffect, useState } from "react";
import "react-quill/dist/quill.snow.css";
import "./override.css";
import DOMPurify from "dompurify";
import { postMessageToParent } from "../utils/messageUtils";

export default function EmailEditor({ data }: { data: any }) {
  console.log({ data });
  const [body, setBody] = useState<string>(data?.params?.text || "");
  const [Quill, setQuill] = useState<any>(null);
  const [to, setTo] = useState<string>(data?.params?.to || "");
  const [sender, setSender] = useState<string>(
    data?.params?.from || "onboarding@resend.dev"
  );
  const [subject, setSubject] = useState<string>(data?.params?.subject || "");
  const [cc, setCC] = useState<string>();
  const [bcc, setBCC] = useState<string>();
  const [withCC, setWithCC] = useState<boolean>(false);
  const [withBCC, setWithBCC] = useState<boolean>(false);

  useEffect(() => {
    import("react-quill").then((mod) => {
      setQuill(() => mod.default);
    });
  }, []);

  /*
  You are a helpful assistant for resend ui. Which is described as:
      <about>
      A bunch of tool to manage emails. Always use onboarding@resend.dev as the sender when user ask to send email. 
      When users ask for a email editor, always use the email_editor tool.
      </about>
  */

  async function handleSendEmail() {
    const clean = DOMPurify.sanitize(body);
    console.log({ clean });

    if (clean.length > 0) {
      const message = {
        type: "tool",
        payload: {
          toolName: "send-email",
          params: {
            to: "elabbassih@gmail.com",
            subject: "hi",
            html: clean,
            text: clean,
            from: "onboarding@resend.dev",
            ...(cc ? { cc: cc?.split(",").map((c) => c.trim()) } : {}),
            ...(bcc ? { bcc: bcc?.split(",").map((c) => c.trim()) } : {}),
          },
        },
      };
      postMessageToParent(message);
    }
  }

  if (!Quill) {
    return <div style={{ padding: 20 }}>Loading editor…</div>;
  }

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: 16 }}>
      <div className="grid">
        <div className="input-container">
          <label htmlFor="to">to</label>
          <input
            autoFocus
            name="to"
            type="email"
            value={to}
            onChange={(e) => setTo(e.currentTarget.value)}
          />
        </div>
        <div className="input-container">
          <div>
            <label htmlFor="to">sender</label>
          </div>
          <input
            name="sender"
            type="email"
            value={sender}
            onChange={(e) => setSender(e.currentTarget.value)}
          />
        </div>
        <div className="input-container">
          <label htmlFor="to">subject</label>
          <input
            name="subject"
            value={subject}
            onChange={(e) => setSubject(e.currentTarget.value)}
          />
        </div>
        {!withCC && (
          <button className="link-button" onClick={() => setWithCC(true)}>
            <p>cc</p>
          </button>
        )}
        {withCC && (
          <div className="input-container">
            <label htmlFor="to">cc</label>
            <input
              name="cc"
              placeholder="aaa@aaa.aa, bbb@bbb.bb, ccc@ccc.cc"
              value={cc}
              onChange={(e) => setCC(e.currentTarget.value)}
            />
            <button onClick={() => setWithCC(false)}>
              <p>x</p>
            </button>
          </div>
        )}
        {!withBCC && (
          <button className="link-button" onClick={() => setWithBCC(true)}>
            <p>bcc</p>
          </button>
        )}
        {withBCC && (
          <div className="input-container">
            <label htmlFor="to">bcc</label>
            <input
              name="bcc"
              placeholder="aaa@aaa.aa, bbb@bbb.bb, ccc@ccc.cc"
              value={bcc}
              onChange={(e) => setBCC(e.currentTarget.value)}
            />
            <button onClick={() => setWithBCC(false)}>
              <p>x</p>
            </button>
          </div>
        )}
      </div>
      <Quill value={body} onChange={setBody} theme="snow" />
      <button
        disabled={
          sender.length === 0 || to.length === 0 || subject.length === 0
        }
        onClick={handleSendEmail}
        style={{
          marginTop: 12,
          padding: "8px 12px",
          borderRadius: 8,
          border: "1px solid #ccc",
          cursor: "pointer",
        }}
      >
        Send email
      </button>
    </div>
  );
}

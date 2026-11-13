"use client";
import { ExternalLink, KeyRound, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useApp } from "./store";
import { Field, Modal, Spinner } from "./ui";

/** Lets a user connect their own free Google Gemini key for the AI chef. */
export function GeminiKeyDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { act, busy } = useApp();
  const [key, setKey] = useState("");
  const save = async () => {
    const r = await act("setGeminiKey", { key }, { success: "Your Gemini key is connected. The AI chef is now live for you." });
    if (r.ok) { setKey(""); onClose(); }
  };
  return (
    <Modal open={open} onClose={onClose} title="Connect your own Gemini key" subtitle="Free from Google. Takes about a minute."
      footer={<><button onClick={onClose} className="btn-ghost">Cancel</button><button onClick={save} disabled={!!busy || key.trim().length < 20} className="btn-primary">{busy === "setGeminiKey" ? <><Spinner /> Checking with Google…</> : "Connect key"}</button></>}>
      <ol className="space-y-3 text-sm">
        {[
          <>Open <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-palm-600 hover:underline">Google AI Studio <ExternalLink size={12} /></a> and sign in with your Gmail account.</>,
          <>Choose <strong>Create API key</strong> and copy the key it shows you.</>,
          <>Paste the key below.</>,
        ].map((step, i) => (
          <li key={i} className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-palm-100 text-xs font-bold text-palm-700">{i + 1}</span><span className="leading-relaxed">{step}</span></li>
        ))}
      </ol>
      <div className="mt-5">
        <Field label="Gemini API key"><input className="input font-mono" type="password" autoComplete="off" value={key} onChange={(e) => setKey(e.target.value)} placeholder="Paste your key here" maxLength={200} /></Field>
      </div>
      <p className="mt-4 flex items-start gap-2 rounded-xl bg-ivory p-3 text-xs leading-relaxed text-ink-soft"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-palm-600" /> Your key is checked with Google, then stored encrypted and used only for your own “Ask the chef” questions. It is never shown again, and you can remove it at any time in your profile.</p>
    </Modal>
  );
}

/** Status card for the profile page. */
export function GeminiKeyCard() {
  const { state, act, busy } = useApp();
  const [open, setOpen] = useState(false);
  const { ownKey, sharedKey } = state.ai;
  return (
    <section className="card space-y-3 p-5">
      <h2 className="flex items-center gap-2 text-lg font-semibold"><KeyRound size={18} className="text-suya-600" /> AI chef</h2>
      <p className="text-sm text-ink-soft">
        {ownKey ? "Your own Gemini key is connected. “Ask the chef” uses it for your questions."
          : sharedKey ? "The AI chef is switched on for everyone. If answers stop arriving at busy times, connect your own free Gemini key."
          : "The AI chef is showing built-in cooking guidance. Connect your own free Gemini key to get live answers."}
      </p>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setOpen(true)} className="btn-outline">{ownKey ? "Replace my key" : "Connect my own key"}</button>
        {ownKey && <button onClick={() => act("removeGeminiKey", {}, { success: "Your Gemini key was removed." })} disabled={!!busy} className="btn-danger">Remove my key</button>}
      </div>
      <GeminiKeyDialog open={open} onClose={() => setOpen(false)} />
    </section>
  );
}

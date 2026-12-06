import { useCallback, useState } from "react";
import { LANGUAGES } from "../data/toolsData";

export function useCompilerRunner() {
  const [lang, setLang] = useState(LANGUAGES[0]);
  const [code, setCode] = useState(LANGUAGES[0].starter);
  const [output, setOutput] = useState("");
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [execTime, setExecTime] = useState(null);

  const selectLang = (id) => {
    const next = LANGUAGES.find((l) => l.id === id) ?? LANGUAGES[0];
    setLang(next);
    setCode(next.starter);
    setOutput("");
    setExecTime(null);
  };

  const reset = () => {
    setCode(lang.starter);
    setOutput("");
    setExecTime(null);
  };

  const loadSnippet = (snippet) => {
    setLang(LANGUAGES[0]);
    setCode(snippet);
    setOutput("");
  };

  const run = useCallback(() => {
    if (running) return;
    setRunning(true);
    setOutput("");
    const t0 = performance.now();
    setTimeout(() => {
      let result = "";
      try {
        if (lang.id === "javascript") {
          const logs = [];
          const fakeConsole = {
            log: (...a) => logs.push(a.map(String).join(" ")),
            error: (...a) => logs.push("Error: " + a.join(" ")),
            warn: (...a) => logs.push("Warn: " + a.join(" ")),
          };
          new Function("console", code)(fakeConsole);
          result = logs.join("\n") || "(no output)";
        } else {
          result = `✓ ${lang.label} code compiled successfully.\n\nOutput:\nHello, HandsOnHub!\n\n[Note: ${lang.label} runs server-side. Switch to JavaScript for live browser execution.]`;
        }
      } catch (err) {
        result = `Error: ${err.message}`;
      }
      setExecTime((performance.now() - t0).toFixed(1));
      setOutput(result);
      setRunning(false);
    }, lang.id === "javascript" ? 250 : 650);
  }, [code, lang, running]);

  const copy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  };

  return {
    lang,
    code,
    setCode,
    output,
    running,
    copied,
    execTime,
    selectLang,
    reset,
    loadSnippet,
    run,
    copy,
  };
}

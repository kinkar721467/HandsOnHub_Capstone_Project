import { useEffect, useRef, useState } from "react";

function Button({ children, ...props }) {
  return (
    <button type="button" {...props}
      className="rounded-lg border border-white/20 px-3 py-2 text-sm text-white hover:bg-white/10 disabled:opacity-40">
      {children}
    </button>
  );
}

export default function InterviewMedia({ mode, question, disabled, onTranscript, onMetrics, onRecording }) {
  const videoRef = useRef(null);
  const cameraStream = useRef(null);
  const cameraRequest = useRef(0);
  const recognitionRef = useRef(null);
  const recordingStart = useRef(0);
  const recordingTimer = useRef(null);
  const mounted = useRef(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraPending, setCameraPending] = useState(false);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState("");
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const lastSpoken = useRef("");
  const speech = typeof window !== "undefined" && "speechSynthesis" in window;
  const Recognizer = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);

  // Stop devices and pending requests when the room closes.
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      cameraRequest.current++;
      cameraStream.current?.getTracks().forEach(t => t.stop());
      cameraStream.current = null;
      clearTimeout(recordingTimer.current);
      const active = recognitionRef.current;
      recognitionRef.current = null;
      if (active) {
        active.onend = null;
        active.onresult = null;
        active.onerror = null;
        try { active.abort(); } catch {}
      }
      window.speechSynthesis?.cancel();
    };
  }, []);

  function stopCamera() {
    cameraRequest.current++;
    cameraStream.current?.getTracks().forEach(t => t.stop());
    cameraStream.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraOn(false);
    setCameraPending(false);
  }

  async function startCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Camera needs a supported browser and HTTPS or localhost.");
      return;
    }
    const request = ++cameraRequest.current;
    setCameraPending(true);
    setError("");
    try {
      const media = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" }, audio: false });
      if (!mounted.current || cameraRequest.current !== request) {
        media.getTracks().forEach(track => track.stop());
        return;
      }
      cameraStream.current = media;
      if (videoRef.current) videoRef.current.srcObject = media;
      media.getVideoTracks().forEach(track => { track.onended = () => {
        if (mounted.current && cameraStream.current === media) stopCamera();
      }; });
      setCameraOn(true);
    } catch {
      if (mounted.current && cameraRequest.current === request) setError("Camera access failed. Check browser permissions or continue without video.");
    } finally {
      if (mounted.current && cameraRequest.current === request) setCameraPending(false);
    }
  }

  function speak(text) {
    if (!speech || !text || recognitionRef.current) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-IN";
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(v => v.localService && v.lang === "en-IN") ||
      voices.find(v => v.localService && v.lang.startsWith("en"));
    if (voice) utterance.voice = voice;
    utterance.rate = 0.95;
    utterance.onstart = () => { if (mounted.current) setSpeaking(true); };
    utterance.onend = utterance.onerror = () => { if (mounted.current) setSpeaking(false); };
    lastSpoken.current = text;
    window.speechSynthesis.speak(utterance);
  }
  useEffect(() => {
    if (autoSpeak && question && question !== lastSpoken.current && !disabled) speak(question);
    // Only read a new question once; replay is always manual.
  }, [question, autoSpeak, disabled]);

  function stopRecording() {
    try { recognitionRef.current?.stop(); } catch {}
  }

  function stopSpeech() {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
    setAutoSpeak(false);
  }

  function toggleAutoSpeak() {
    if (autoSpeak) {
      stopSpeech();
    } else {
      setAutoSpeak(true);
      speak(question);
    }
  }

  function startRecording() {
    if (!Recognizer || recognitionRef.current || disabled) return;
    window.speechSynthesis?.cancel();
    setSpeaking(false);
    setError("");
    setInterim("");
    const engine = new Recognizer();
    recognitionRef.current = engine;
    engine.lang = "en-IN";
    engine.continuous = true;
    engine.interimResults = true;
    let finalText = "";
    let failed = false;
    setListening(true);
    onRecording(true);
    onMetrics(null);
    recordingStart.current = 0;
    engine.onstart = () => {
      recordingStart.current = performance.now();
      recordingTimer.current = setTimeout(() => { try { engine.stop(); } catch {} }, 120000);
    };
    engine.onresult = event => {
      if (!mounted.current || recognitionRef.current !== engine) return;
      let done = "";
      let pending = "";
      for (let i = 0; i < event.results.length; i++) {
        const text = event.results[i][0].transcript;
        if (event.results[i].isFinal) done += " " + text;
        else pending += " " + text;
      }
      finalText = done.trim().slice(0, 4000);
      if (finalText) onTranscript(finalText);
      setInterim(pending.trim());
    };
    const finalize = () => {
      if (recognitionRef.current !== engine) return;
      recognitionRef.current = null;
      clearTimeout(recordingTimer.current);
      if (!mounted.current) return;
      setListening(false);
      onRecording(false);
      setInterim("");
      if (finalText && recordingStart.current && !failed) {
        const seconds = Math.min(120, Math.max(1, Math.round((performance.now() - recordingStart.current) / 1000)));
        onMetrics({ durationSeconds: seconds, wordCount: finalText.split(/\s+/).length });
      }
    };
    engine.onerror = event => {
      failed = true;
      if (mounted.current) setError("Speech recognition unavailable (" + event.error + "). You can retry or type your answer.");
      try { engine.abort(); } catch {}
      finalize();
    };
    engine.onend = finalize;
    try {
      engine.start();
    } catch {
      failed = true;
      finalize();
      setError("Could not start microphone. Check permissions or type your answer.");
    }
  }

  return <section className="flex flex-col gap-3 rounded-xl border border-white/10 p-3 text-white">
    {mode === "video" && <div>
      <div className="relative overflow-hidden rounded-xl bg-black aspect-video">
        <video ref={videoRef} autoPlay muted playsInline className="h-full w-full object-cover" style={{transform:"scaleX(-1)"}} aria-label="Local webcam preview"/>
        {!cameraOn && <div className="absolute inset-0 grid place-items-center text-sm text-white/60">Camera off</div>}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button disabled={disabled || cameraPending} onClick={cameraOn ? stopCamera : startCamera}>{cameraPending ? "Requesting camera…" : cameraOn ? "Turn camera off" : "Enable camera"}</Button>
        {cameraPending && <Button onClick={stopCamera}>Cancel</Button>}
      </div>
      <p className="mt-2 text-xs text-white/60">Local webcam preview only. No recording, upload or facial scoring.</p>
    </div>}
    <div className="flex flex-wrap gap-2">
      <Button disabled={!speech || disabled || listening} onClick={()=>speak(question)}>Read question aloud</Button>
      <Button disabled={!speech} onClick={stopSpeech}>Stop speech</Button>
      <Button disabled={!speech || listening} aria-pressed={autoSpeak} onClick={toggleAutoSpeak}>Auto-read: {autoSpeak ? "on" : "off"}</Button>
    </div>
    {speaking && <p className="text-xs text-white/60" role="status">Isha is speaking…</p>}
    {!speech && <p className="text-xs text-white/60">Speech playback is not available in this browser. Read the question on screen.</p>}
    <div className="flex flex-wrap gap-2">
      <Button disabled={!Recognizer || disabled || listening} onClick={startRecording}>Start voice answer</Button>
      <Button disabled={!listening} onClick={stopRecording}>Stop microphone</Button>
    </div>
    {listening && <p role="status" className="text-sm text-emerald-300">Listening… {interim}</p>}
    {!Recognizer && <p className="text-xs text-white/60">Speech recognition is not supported here. Try Chrome or Edge, or type your answer.</p>}
    <p className="text-xs text-white/60">A new recording replaces the draft once speech is recognized. Review and edit before submitting. Browser speech recognition may use the browser provider's online service.</p>
    {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
  </section>;
}

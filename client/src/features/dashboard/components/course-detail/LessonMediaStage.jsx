import { useState } from "react";
import { resolveMediaUrl } from "../../../../shared/utils/mediaUrl";
import { extractYoutubeId, IC, P } from "./courseDetailIcons";
import { isExternalHttpUrl, isSafeMediaUrl } from "./urlSafety";
import CircuitLabVisualizer from "./CircuitLabVisualizer";

function renderInlineMarkdown(text) {
  const parts = String(text || "").split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return <code key={idx}>{part.slice(1, -1)}</code>;
    }
    return part;
  });
}

function FormattedLessonProse({ content }) {
  const lines = String(content || "").split(/\r?\n/);
  const blocks = [];
  let listItems = [];
  let listType = null;

  const flushList = (key) => {
    if (listItems.length > 0) {
      const Tag = listType === "ol" ? "ol" : "ul";
      blocks.push(
        <Tag key={`${Tag}-${key}`}>
          {listItems.map((it, idx) => (
            <li key={idx}>{renderInlineMarkdown(it)}</li>
          ))}
        </Tag>
      );
      listItems = [];
      listType = null;
    }
  };

  lines.forEach((raw, idx) => {
    const line = raw.trim();
    if (!line) {
      flushList(idx);
      return;
    }
    if (line.startsWith("## ") || line.startsWith("### ")) {
      flushList(idx);
      blocks.push(<h4 key={idx}>{renderInlineMarkdown(line.replace(/^#{2,3}\s+/, ""))}</h4>);
    } else if (line.startsWith("# ")) {
      flushList(idx);
      blocks.push(<h3 key={idx}>{renderInlineMarkdown(line.replace(/^#\s+/, ""))}</h3>);
    } else if (line.startsWith("- ") || line.startsWith("* ")) {
      if (listType === "ol") flushList(idx);
      listType = "ul";
      listItems.push(line.slice(2));
    } else if (/^\d+\.\s+/.test(line)) {
      if (listType === "ul") flushList(idx);
      listType = "ol";
      listItems.push(line.replace(/^\d+\.\s+/, ""));
    } else if (/^[A-Za-zΣΔ]+\s*=\s*.+/.test(line) && line.length < 48) {
      flushList(idx);
      blocks.push(
        <div key={idx} className="formula">
          {line}
        </div>
      );
    } else {
      flushList(idx);
      blocks.push(<p key={idx}>{renderInlineMarkdown(line)}</p>);
    }
  });
  flushList("end");

  return <div className="hoh-cd-prose">{blocks}</div>;
}

function EmptyStage({ icon, title, subtitle }) {
  return (
    <div className="grid justify-items-center gap-1.5 rounded-2xl border border-dashed border-[#232329] bg-[#111114] px-5 py-14 text-center text-[#8d8d98]">
      <IC path={icon} className="h-8 w-8 text-[#8b7cf6]" />
      <b className="text-base text-[#f5f5f7]">{title}</b>
      <span className="text-sm">{subtitle}</span>
    </div>
  );
}

export default function LessonMediaStage({ item }) {
  const [toolKey, setToolKey] = useState(0);

  if (!item || item.kind === "quiz") return null;

  if (item.kind === "youtube") {
    const id = extractYoutubeId(item.lesson?.youtubeUrl);
    if (!id) {
      return (
        <EmptyStage
          icon={P.vid}
          title="Video coming soon"
          subtitle="This lesson’s video has not been published yet."
        />
      );
    }

    return (
      <div>
        <div className="relative grid aspect-video place-items-center overflow-hidden rounded-[22px] border border-[#232329] bg-[#0d0d11] text-center text-white">
          <div className="grid justify-items-center gap-2.5 p-5">
            <div className="grid h-16 w-16 place-items-center rounded-full border border-white/20 bg-white text-[#09090b]">
              <IC path={P.play} className="h-7 w-7 fill-current" />
            </div>
            <small className="opacity-75">Loading video…</small>
          </div>
          <iframe
            key={item.id}
            src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1`}
            title={item.title}
            className="absolute inset-0 h-full w-full border-0 bg-transparent"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2.5">
          <a
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#232329] bg-[#111114] px-3.5 py-2 text-xs font-bold text-white transition hover:border-[#8b7cf6]"
            href={`https://www.youtube.com/watch?v=${id}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <IC path={P.ext} />
            Open on YouTube
          </a>
          <span className="text-xs text-[#8d8d98]">Video not loading? Open it on YouTube.</span>
        </div>
      </div>
    );
  }

  if (item.kind === "pdf") {
    const resolvedPdf = resolveMediaUrl(item.lesson?.pdfUrl);
    if (!resolvedPdf || !isSafeMediaUrl(resolvedPdf)) {
      return (
        <EmptyStage
          icon={P.pdf}
          title="Document coming soon"
          subtitle="This PDF has not been published yet."
        />
      );
    }

    return (
      <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02]">
        <div className="flex flex-wrap items-center gap-3 border-b border-white/[0.08] bg-white/[0.03] px-4 py-3">
          <IC path={P.pdf} className="h-[18px] w-[18px] text-zinc-200" />
          <b className="text-sm text-white">{item.lesson?.pdfFileName || `${item.title}.pdf`}</b>
          <span className="flex-1" />
          <a
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-xs font-bold text-white transition hover:border-white/25"
            href={resolvedPdf}
            target="_blank"
            rel="noopener noreferrer"
          >
            <IC path={P.ext} />
            Open in new tab
          </a>
        </div>
        <iframe
          key={item.id}
          src={`${resolvedPdf}#view=FitH`}
          title={item.title}
          className="block h-[620px] w-full border-0 bg-white"
        />
      </div>
    );
  }

  if (item.kind === "tool") {
    const toolUrl = item.lesson?.toolUrl?.trim();
    if (!toolUrl || !isSafeMediaUrl(toolUrl)) {
      return <CircuitLabVisualizer />;
    }

    const isExternal = isExternalHttpUrl(toolUrl);
    return (
      <div className="overflow-hidden rounded-[22px] border border-[#232329] bg-[#17171b]">
        <div className="flex flex-wrap items-center gap-3 border-b border-[#232329] bg-[#111114] px-4 py-3">
          <IC path={P.chip} className="h-[18px] w-[18px] text-[#38bdf8]" />
          <b className="text-sm text-white">{item.lesson?.toolTitle || item.title}</b>
          <span className="flex-1" />
          <button
            type="button"
            onClick={() => setToolKey((k) => k + 1)}
            className="rounded-xl border border-[#232329] bg-[#17171b] px-3 py-1.5 text-xs font-bold text-white transition hover:border-[#38bdf8]"
          >
            Reload
          </button>
          <a
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#232329] bg-[#17171b] px-3 py-1.5 text-xs font-bold text-white transition hover:border-[#38bdf8]"
            href={toolUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <IC path={P.ext} />
            Open in new tab
          </a>
        </div>
        <iframe
          key={`${item.id}-${toolKey}`}
          src={toolUrl}
          title={item.lesson?.toolTitle || item.title}
          sandbox={
            isExternal
              ? "allow-scripts allow-forms allow-popups"
              : "allow-scripts allow-same-origin allow-forms"
          }
          className="block h-[620px] w-full border-0 bg-[#09090b]"
        />
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#232329] bg-[#111114] p-6">
      <FormattedLessonProse
        content={item.lesson?.textContent || "No content added for this lesson yet."}
      />
    </div>
  );
}

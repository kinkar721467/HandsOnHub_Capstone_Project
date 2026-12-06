import { useEffect } from "react";

export default function Modal({
  open,
  onClose,
  title,
  children,
  as = "div",
  onSubmit,
  overlayClassName = "ov",
  panelClassName = "md",
  titleStyle = { fontSize: 17 },
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const Panel = as;

  return (
    <div
      className={overlayClassName}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <Panel
        className={panelClassName}
        role="dialog"
        aria-label={title}
        onSubmit={as === "form" ? onSubmit : undefined}
      >
        {title && <h3 style={titleStyle}>{title}</h3>}
        {children}
      </Panel>
    </div>
  );
}

export default function Card({
  children,
  variant = "panel",
  className = "",
  style: extraStyle = {},
  ...props
}) {
  if (variant === "admin") {
    return (
      <div
        className={`card${className ? ` ${className}` : ""}`}
        style={extraStyle}
        {...props}
      >
        {children}
      </div>
    );
  }

  if (variant === "subtle") {
    return (
      <div
        className={`rounded-2xl p-4 sm:p-5 mb-3.5 ${className}`}
        style={{
          background: "rgba(255,255,255,0.025)",
          border: "1px solid rgba(255,255,255,0.08)",
          ...extraStyle,
        }}
        {...props}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl p-5 sm:p-6 ${className}`}
      style={{
        background:
          "linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.015) 100%)",
        border: "1px solid rgba(255,255,255,0.09)",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.07)",
        ...extraStyle,
      }}
      {...props}
    >
      {children}
    </div>
  );
}

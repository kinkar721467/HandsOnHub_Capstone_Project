import Spinner from "./Spinner";

export default function Button({
  children,
  loading = false,
  variant = "primary",
  className = "",
  style: extraStyle = {},
  ...props
}) {
  if (variant === "save") {
    return (
      <button
        type="button"
        {...props}
        disabled={loading || props.disabled}
        className={`px-6 py-2.5 rounded-xl text-sm font-semibold text-[#09090b] transition-all duration-200
                   hover:bg-zinc-200 active:scale-95 ${className}`}
        style={{
          background: "#ffffff",
          boxShadow: "0 0 20px rgba(255,255,255,0.12)",
          ...extraStyle,
        }}
      >
        {children}
      </button>
    );
  }

  if (variant === "admin" || variant === "admin-ghost") {
    const baseCls = variant === "admin" ? "btn" : "ghost";
    return (
      <button
        type="button"
        {...props}
        disabled={loading || props.disabled}
        className={`${baseCls}${className ? ` ${className}` : ""}`}
        style={extraStyle}
      >
        {children}
      </button>
    );
  }

  const variants = {
    primary:
      "text-[#09090b] font-semibold hover:bg-zinc-200",
    ghost:
      "bg-white/[0.05] hover:bg-white/[0.1] text-white border border-white/[0.12] hover:border-white/[0.24]",
    danger:
      "bg-red-600/80 hover:bg-red-600 text-white",
  };

  const inlineStyle = variant === "primary" ? {
    background: "#ffffff",
    boxShadow: "0 0 24px rgba(255,255,255,0.14), inset 0 1px 0 rgba(255,255,255,0.8)",
    ...extraStyle,
  } : extraStyle;

  return (
    <button
      {...props}
      style={inlineStyle}
      disabled={loading || props.disabled}
      className={`
        relative flex items-center justify-center gap-2 px-5 py-3 rounded-xl
        font-medium text-sm transition-all duration-200
        active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]}
        ${className}
      `}
    >
      {loading && <Spinner size={16} color={variant === "primary" ? "#09090b" : "#ffffff"} />}
      {children}
    </button>
  );
}

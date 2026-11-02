import Spinner from "./Spinner";

export default function Button({
  children,
  loading = false,
  variant = "primary",
  className = "",
  ...props
}) {
  const variants = {
    primary:
      "bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white shadow-lg shadow-purple-900/40",
    ghost:
      "bg-white/5 hover:bg-white/10 text-white border border-white/10 hover:border-white/20",
    danger:
      "bg-red-600/80 hover:bg-red-600 text-white",
  };

  return (
    <button
      {...props}
      disabled={loading || props.disabled}
      className={`
        relative flex items-center justify-center gap-2 px-5 py-3 rounded-xl
        font-medium text-sm transition-all duration-200
        active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]}
        ${className}
      `}
    >
      {loading && <Spinner size={16} color="white" />}
      {children}
    </button>
  );
}

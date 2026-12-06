import { forwardRef, isValidElement } from "react";

const Input = forwardRef(function Input(
  {
    variant = "default",
    label,
    error,
    icon: Icon,
    rightIcon: RightIcon,
    onRightIconClick,
    className = "",
    style: extraStyle,
    ...props
  },
  ref
) {
  if (variant === "profile") {
    return (
      <input
        ref={ref}
        {...props}
        className={`w-full px-4 py-2.5 text-sm placeholder-gray-600 rounded-xl outline-none
                   transition-all duration-200 focus:ring-2 focus:ring-white/20 ${
                     props.readOnly ? "text-white/50 cursor-default" : "text-white"
                   } ${className}`}
        style={{
          background: "rgba(255,255,255,0.05)",
          border: error
            ? "1px solid #ef4444"
            : "1px solid rgba(255,255,255,0.1)",
          ...extraStyle,
        }}
      />
    );
  }

  const renderIcon = (nodeOrComp) => {
    if (!nodeOrComp) return null;
    if (isValidElement(nodeOrComp)) return nodeOrComp;
    const Comp = nodeOrComp;
    return <Comp size={16} />;
  };

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-xs font-medium text-gray-400 tracking-wide uppercase">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
            {renderIcon(Icon)}
          </span>
        )}
        <input
          ref={ref}
          {...props}
          className={`
            w-full rounded-xl py-3 text-sm text-white placeholder-gray-600
            border transition-all duration-200
            focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-white/30
            ${Icon ? "pl-10" : "pl-4"}
            ${RightIcon ? "pr-10" : "pr-4"}
            ${error
              ? "border-red-500/60 bg-red-950/20"
              : "border-white/8 bg-white/5 hover:border-white/15"}
            ${className}
          `}
          style={{
            background: error ? undefined : "rgba(255,255,255,0.05)",
            ...extraStyle,
          }}
        />
        {RightIcon && (
          <button
            type="button"
            onClick={onRightIconClick}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
          >
            {renderIcon(RightIcon)}
          </button>
        )}
      </div>
      {typeof error === "string" && error && (
        <p className="text-xs text-red-400">{error}</p>
      )}
    </div>
  );
});

export default Input;

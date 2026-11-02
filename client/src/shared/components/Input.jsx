import { forwardRef } from "react";

const Input = forwardRef(function Input(
  { label, error, icon: Icon, rightIcon, onRightIconClick, className = "", ...props },
  ref
) {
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
            <Icon size={16} />
          </span>
        )}
        <input
          ref={ref}
          {...props}
          className={`
            w-full rounded-xl py-3 text-sm text-white placeholder-gray-600
            border transition-all duration-200
            focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500
            ${Icon ? "pl-10" : "pl-4"}
            ${rightIcon ? "pr-10" : "pr-4"}
            ${error
              ? "border-red-500/60 bg-red-950/20"
              : "border-white/8 bg-white/5 hover:border-white/15"}
            ${className}
          `}
          style={{ background: error ? undefined : "rgba(255,255,255,0.05)" }}
        />
        {rightIcon && (
          <button
            type="button"
            onClick={onRightIconClick}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
          >
            <rightIcon size={16} />
          </button>
        )}
      </div>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
});

export default Input;

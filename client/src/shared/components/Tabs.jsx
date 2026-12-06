export default function Tabs({
  tabs = [],
  activeTab,
  onChange,
  variant = "pills",
  className = "",
}) {
  if (variant === "segmented") {
    return (
      <div
        className={`flex gap-1 p-1 rounded-xl mb-7 ${className}`}
        style={{
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all duration-300
                ${isActive ? "text-[#09090b]" : "text-zinc-400 hover:text-zinc-200"}`}
              style={
                isActive
                  ? {
                      background: "#ffffff",
                      boxShadow: "0 2px 14px rgba(255,255,255,0.16)",
                    }
                  : {}
              }
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className={`flex items-center gap-1 p-1 rounded-2xl flex-wrap ${className}`}
      style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-medium
                       transition-all duration-200 whitespace-nowrap"
            style={{
              background: isActive ? "#ffffff" : "transparent",
              color: isActive ? "#09090b" : "rgba(255,255,255,0.58)",
              boxShadow: isActive ? "0 2px 14px rgba(255,255,255,0.14)" : "none",
              border: isActive ? "1px solid #ffffff" : "1px solid transparent",
            }}
          >
            {tab.icon && (
              <span
                style={{
                  color: isActive ? "#09090b" : "rgba(255,255,255,0.45)",
                }}
              >
                {tab.icon}
              </span>
            )}
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

import Card from "./Card";

export function RepeatableCard({ title, canRemove, onRemove, children }) {
  return (
    <Card variant="subtle">
      <div className="flex items-center justify-between mb-4">
        <span className="text-[13px] font-semibold text-white/90">{title}</span>
        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="text-[12px] font-medium transition-colors hover:text-red-400"
            style={{ color: "rgba(255,255,255,0.45)" }}
          >
            Remove
          </button>
        )}
      </div>
      {children}
    </Card>
  );
}

export function AddMoreButton({ label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="self-start flex items-center gap-1.5 text-xs font-medium mt-1 transition-colors duration-200 hover:text-white"
      style={{ color: "rgba(255,255,255,0.55)" }}
    >
      <svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      >
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
      {label}
    </button>
  );
}

export default function RepeatableSection({
  items = [],
  getTitle,
  onRemove,
  onAdd,
  addLabel = "Add more",
  renderItem,
}) {
  return (
    <>
      {items.map((item, i) => (
        <RepeatableCard
          key={i}
          title={getTitle ? getTitle(item, i) : `Item ${i + 1}`}
          canRemove={items.length > 1}
          onRemove={() => onRemove?.(i)}
        >
          {renderItem(item, i)}
        </RepeatableCard>
      ))}
      {onAdd && <AddMoreButton label={addLabel} onClick={onAdd} />}
    </>
  );
}

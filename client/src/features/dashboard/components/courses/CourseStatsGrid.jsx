import { Icon } from "../../data/coursesIcons";

export default function CourseStatsGrid({ items }) {
  return (
    <section className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="flex items-center gap-3.5 rounded-2xl border border-[#232329] bg-[#111114] p-4"
        >
          <div
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
            style={{ backgroundColor: `${item.color}1f`, color: item.color }}
          >
            <Icon className="h-5 w-5">{item.icon}</Icon>
          </div>
          <div>
            <div className="text-2xl font-extrabold leading-tight tracking-tight text-[#f5f5f7]">
              {item.val}
            </div>
            <div className="text-xs text-[#8d8d98]">{item.label}</div>
          </div>
        </div>
      ))}
    </section>
  );
}

import Icon from "./Icon";

export default function PageHeader({ icon, title, sub, tone = "bg-indigo-100 text-indigo-700" }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${tone}`}><Icon name={icon} /></span>
      <div>
        <h1 className="text-2xl leading-tight font-bold lg:text-3xl">{title}</h1>
        {sub && <p className="text-sm text-slate-500">{sub}</p>}
      </div>
    </div>
  );
}

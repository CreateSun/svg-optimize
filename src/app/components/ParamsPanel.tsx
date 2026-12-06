import { usePathname } from "next/navigation";
import React, { useMemo, useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import { PLUGIN_NOTES } from "./optimizerPlugins";

type Param = {
  id: string;
  name: string;
  name_en: string;
  active: boolean;
};

type ParamsPanelProps = {
  params: Param[];
  onChange: (id: string, active: boolean) => void;
  onReset: () => void;
  isDefault: boolean;
  t: (key: string) => string;
};

function Switch({
  id,
  checked,
  onChange,
  label,
}: {
  id: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative mt-0.5 inline-flex h-[18px] w-[30px] shrink-0 items-center rounded-full transition-colors duration-200 ${
        checked ? "bg-gray-900" : "bg-gray-300 hover:bg-gray-400"
      }`}
    >
      <span
        aria-hidden
        className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
          checked ? "translate-x-[14px]" : "translate-x-[2px]"
        }`}
      />
    </button>
  );
}

function Row({
  p,
  zh,
  onChange,
}: {
  p: Param;
  zh: boolean;
  onChange: (id: string, active: boolean) => void;
}) {
  const label = zh ? p.name : p.name_en;
  const note = PLUGIN_NOTES[p.id];
  return (
    <li>
      <label
        htmlFor={`plugin-${p.id}`}
        className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-gray-50"
      >
        <Switch
          id={`plugin-${p.id}`}
          checked={p.active}
          onChange={(v) => onChange(p.id, v)}
          label={label}
        />
        <span className="min-w-0">
          <span className={`block text-[13px] leading-5 ${p.active ? "text-gray-900" : "text-gray-600"}`}>
            {label}
          </span>
          {note && <span className="block text-xs leading-[1.45] text-gray-500">{zh ? note.zh : note.en}</span>}
        </span>
      </label>
    </li>
  );
}

const ParamsPanel: React.FC<ParamsPanelProps> = ({ params, onChange, onReset, isDefault, t }) => {
  const pathname = usePathname();
  const zh = pathname.startsWith("/zh");
  const [query, setQuery] = useState("");

  const activeCount = params.filter((p) => p.active).length;

  const { safe, careful } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const match = (p: Param) =>
      !q || p.name_en.toLowerCase().includes(q) || p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q);
    const list = params.filter(match);
    return {
      safe: list.filter((p) => !(p.id in PLUGIN_NOTES)),
      careful: list.filter((p) => p.id in PLUGIN_NOTES),
    };
  }, [params, query]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="space-y-3 border-b border-gray-100 p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-gray-900">{t("settings_title")}</p>
            <p className="text-xs text-gray-500">
              {activeCount} / {params.length} {t("plugins_on")}
            </p>
          </div>
          <button
            className="btn btn-ghost btn-sm"
            onClick={onReset}
            type="button"
            disabled={isDefault}
            title={t("reset_hint")}
          >
            <RotateCcw size={13} aria-hidden />
            {t("reset")}
          </button>
        </div>
        <label className="relative block">
          <span className="sr-only">{t("filter_plugins")}</span>
          <Search size={14} aria-hidden className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("filter_plugins")}
            className="h-9 w-full rounded-lg border border-gray-200 bg-gray-50 pl-8 pr-3 text-[13px] outline-none transition placeholder:text-gray-400 focus:border-gray-400 focus:bg-white"
          />
        </label>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-2">
        {careful.length > 0 && (
          <>
            <p className="eyebrow px-2 pb-1 pt-2">{t("group_careful")}</p>
            <ul>
              {careful.map((p) => (
                <Row key={p.id} p={p} zh={zh} onChange={onChange} />
              ))}
            </ul>
          </>
        )}
        {safe.length > 0 && (
          <>
            <p className="eyebrow px-2 pb-1 pt-4">{t("group_safe")}</p>
            <ul>
              {safe.map((p) => (
                <Row key={p.id} p={p} zh={zh} onChange={onChange} />
              ))}
            </ul>
          </>
        )}
        {!safe.length && !careful.length && (
          <p className="px-2 py-6 text-center text-sm text-gray-400">{t("no_plugin_match")}</p>
        )}
      </div>
    </div>
  );
};

export default ParamsPanel;

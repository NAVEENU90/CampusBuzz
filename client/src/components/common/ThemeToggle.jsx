import { Sun, Moon, Monitor } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();

  const themes = [
    {
      value: "light",
      label: "Light",
      icon: Sun,
    },
    {
      value: "dark",
      label: "Dark",
      icon: Moon,
    },
    {
      value: "system",
      label: "System",
      icon: Monitor,
    },
  ];

  return (
    <div
      role="group"
      aria-label="Appearance theme"
      className="flex items-center gap-1 rounded-xl bg-campus-surface p-1"
    >
      {themes.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          onClick={() => setTheme(value)}
          aria-pressed={theme === value}
          title={`${label} theme`}
          className={`
            flex flex-1 items-center justify-center
            gap-2 rounded-lg px-3 py-2
            text-xs font-medium transition-colors
            ${
              theme === value
                ? "bg-campus-card text-campus-primary shadow-sm"
                : "text-campus-muted hover:text-campus-text"
            }
          `}
        >
          <Icon size={16} strokeWidth={1.8} />

          <span>{label}</span>
        </button>
      ))}
    </div>
  );
};

export default ThemeToggle;

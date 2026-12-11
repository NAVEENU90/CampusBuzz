import {
  Code,
  BookOpen,
  GraduationCap,
  Briefcase,
  GameController,
  Trophy,
  ChatsCircle,
  MusicNotes,
  Camera,
  Palette,
  Laptop,
  Flask,
  Globe,
  Users,
  Smiley,
} from "@phosphor-icons/react";

const iconConfig = {
  programming: {
    icon: Code,
    color: "text-blue-700 dark:text-blue-300",
    background: "bg-blue-100 dark:bg-blue-950",
  },

  academics: {
    icon: BookOpen,
    color: "text-amber-700 dark:text-amber-300",
    background: "bg-amber-100 dark:bg-amber-950",
  },

  "campus-life": {
    icon: GraduationCap,
    color: "text-orange-700 dark:text-orange-300",
    background: "bg-orange-100 dark:bg-orange-950",
  },

  career: {
    icon: Briefcase,
    color: "text-emerald-700 dark:text-emerald-300",
    background: "bg-emerald-100 dark:bg-emerald-950",
  },

  gaming: {
    icon: GameController,
    color: "text-violet-700 dark:text-violet-300",
    background: "bg-violet-100 dark:bg-violet-950",
  },

  sports: {
    icon: Trophy,
    color: "text-yellow-700 dark:text-yellow-300",
    background: "bg-yellow-100 dark:bg-yellow-950",
  },

  music: {
    icon: MusicNotes,
    color: "text-pink-700 dark:text-pink-300",
    background: "bg-pink-100 dark:bg-pink-950",
  },

  photography: {
    icon: Camera,
    color: "text-cyan-700 dark:text-cyan-300",
    background: "bg-cyan-100 dark:bg-cyan-950",
  },

  art: {
    icon: Palette,
    color: "text-rose-700 dark:text-rose-300",
    background: "bg-rose-100 dark:bg-rose-950",
  },

  technology: {
    icon: Laptop,
    color: "text-indigo-700 dark:text-indigo-300",
    background: "bg-indigo-100 dark:bg-indigo-950",
  },

  science: {
    icon: Flask,
    color: "text-teal-700 dark:text-teal-300",
    background: "bg-teal-100 dark:bg-teal-950",
  },

  travel: {
    icon: Globe,
    color: "text-sky-700 dark:text-sky-300",
    background: "bg-sky-100 dark:bg-sky-950",
  },

  clubs: {
    icon: Users,
    color: "text-purple-700 dark:text-purple-300",
    background: "bg-purple-100 dark:bg-purple-950",
  },

  memes: {
    icon: Smiley,
    color: "text-yellow-700 dark:text-yellow-300",
    background: "bg-yellow-100 dark:bg-yellow-950",
  },

  general: {
    icon: ChatsCircle,
    color: "text-campus-primary",
    background: "bg-campus-secondary",
  },
};

// Alternative community names

const aliases = {
  coding: "programming",
  placements: "career",
  education: "academics",
  "college-life": "campus-life",
  tech: "technology",
};

// Reusable icon sizes

const sizes = {
  xs: {
    container: "size-6",
    icon: 14,
  },

  sm: {
    container: "size-8",
    icon: 18,
  },

  md: {
    container: "size-10",
    icon: 23,
  },

  lg: {
    container: "size-14",
    icon: 30,
  },

  xl: {
    container: "size-20",
    icon: 44,
  },
};

const CommunityIcon = ({ community, size = "md", className = "" }) => {
  const name =
    typeof community === "string"
      ? community
      : community?.slug || community?.name || "general";

  const normalizedName = name.toLowerCase().trim().replace(/\s+/g, "-");

  const key = aliases[normalizedName] || normalizedName;

  const config = Object.hasOwn(iconConfig, key)
    ? iconConfig[key]
    : iconConfig.general;

  const selectedSize = sizes[size] || sizes.md;

  const Icon = config.icon;

  return (
    <div
      aria-hidden="true"
      className={`
        flex shrink-0 items-center justify-center
        rounded-full
        ${selectedSize.container}
        ${config.background}
        ${config.color}
        ${className}
      `}
    >
      <Icon size={selectedSize.icon} weight="duotone" />
    </div>
  );
};

export default CommunityIcon;

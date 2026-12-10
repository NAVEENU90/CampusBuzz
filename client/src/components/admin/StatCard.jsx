import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const StatCard = ({ title, value, icon: Icon, color, background, path }) => {
  return (
    <div className="bg-campus-card border border-campus-border rounded-2xl p-5 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center ${background} ${color}`}
        >
          <Icon size={24} />
        </div>

        <Link
          to={path}
          aria-label={`View ${title}`}
          className="text-campus-muted hover:text-campus-primary"
        >
          <ArrowUpRight size={20} />
        </Link>
      </div>

      <p className="text-sm text-campus-muted mt-5">{title}</p>

      <h2 className="text-3xl font-bold mt-2">{value}</h2>
    </div>
  );
};

export default StatCard;

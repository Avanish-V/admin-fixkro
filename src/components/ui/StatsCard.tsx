import { motion } from "framer-motion";
import { LucideIcon, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  icon: LucideIcon;
  iconColor?: string;
  delay?: number;
}

export const StatsCard = ({
  title,
  value,
  change,
  changeType = "neutral",
  icon: Icon,
  delay = 0,
}: StatsCardProps) => {
  const ChangeIcon =
    changeType === "positive" ? TrendingUp :
    changeType === "negative" ? TrendingDown : Minus;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className="admin-card p-5 hover:border-primary/30 transition-all duration-200 hover:shadow-md group"
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className={cn(
            "w-10 h-10 rounded-lg flex items-center justify-center transition-colors duration-200",
            "bg-secondary group-hover:bg-primary/10"
          )}
        >
          <Icon className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
        </div>
        {change && (
          <span
            className={cn(
              "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full",
              changeType === "positive" && "bg-emerald-50 text-emerald-700",
              changeType === "negative" && "bg-red-50 text-red-700",
              changeType === "neutral" && "bg-secondary text-muted-foreground"
            )}
          >
            <ChangeIcon className="w-3 h-3" />
            {change}
          </span>
        )}
      </div>

      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
          {title}
        </p>
        <p className="text-2xl font-bold text-foreground leading-none">{value}</p>
      </div>
    </motion.div>
  );
};

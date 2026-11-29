import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Plus, LucideIcon } from "lucide-react";

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
    icon?: LucideIcon;
  };
}

export const PageHeader = ({ title, description, action }: PageHeaderProps) => {
  const ActionIcon = action?.icon || Plus;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-5 sm:mb-8"
    >
      <div className="min-w-0">
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground tracking-tight">
          {title}
        </h1>
        {description && (
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">
            {description}
          </p>
        )}
      </div>
      {action && (
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full sm:w-auto shrink-0"
        >
          <Button
            onClick={action.onClick}
            className="btn-gradient gap-2 w-full sm:w-auto text-xs sm:text-sm h-9 sm:h-10 justify-center"
          >
            <ActionIcon className="w-4 h-4" />
            {action.label}
          </Button>
        </motion.div>
      )}
    </motion.div>
  );
};
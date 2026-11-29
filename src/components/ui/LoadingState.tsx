import { cn } from "@/lib/utils";

interface LoadingStateProps {
  message?: string;
  description?: string;
  fullPage?: boolean;
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}

export const LoadingState = ({
  fullPage = false,
  className,
  size = "md",
}: LoadingStateProps) => {
  const sizeMap = {
    sm: { container: "min-h-[140px]", spinner: "w-7 h-7", stroke: 3.5 },
    md: { container: "min-h-[280px]", spinner: "w-11 h-11", stroke: 4 },
    lg: { container: "min-h-[400px]", spinner: "w-16 h-16", stroke: 4.5 },
    xl: { container: "min-h-[500px]", spinner: "w-20 h-20", stroke: 5 },
  };

  const selectedSize = sizeMap[size] || sizeMap.md;

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center w-full",
        fullPage ? "min-h-[calc(100vh-14rem)] flex-1 h-full" : selectedSize.container,
        className
      )}
    >
      <div className="relative flex items-center justify-center">
        {/* Soft background ambient glow */}
        <div className="absolute rounded-full bg-primary/15 blur-xl w-14 h-14 animate-pulse pointer-events-none" />

        {/* Circular SVG indeterminate progress loader */}
        <svg
          className={cn("animate-spin text-primary", selectedSize.spinner)}
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Subtle track ring */}
          <circle
            cx="24"
            cy="24"
            r="19"
            stroke="currentColor"
            strokeWidth={selectedSize.stroke}
            className="opacity-20"
          />
          {/* Active rotating circular arc */}
          <circle
            cx="24"
            cy="24"
            r="19"
            stroke="currentColor"
            strokeWidth={selectedSize.stroke}
            strokeLinecap="round"
            strokeDasharray="95"
            strokeDashoffset="65"
            className="opacity-95"
          />
        </svg>
      </div>
    </div>
  );
};

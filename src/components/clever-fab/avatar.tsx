import { motion } from "framer-motion";
import { Bot, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface CleverFABAvatarProps {
  avatar?: string;
  name?: string;
  role: "user" | "assistant" | "error" | "custom";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function CleverFABAvatar({
  avatar,
  name,
  role,
  size = "md",
  className,
}: CleverFABAvatarProps) {
  const sizeClasses = {
    sm: "h-6 w-6",
    md: "h-8 w-8",
    lg: "h-10 w-10",
  };

  const iconSizes = {
    sm: "h-3 w-3",
    md: "h-4 w-4",
    lg: "h-5 w-5",
  };

  const isUser = role === "user";
  const isError = role === "error";
  const isCustom = role === "custom";
  const displayName =
    name ||
    (isUser ? "You" : isError ? "Error" : isCustom ? "Custom" : "AI Assistant");

  return (
    <motion.div
      className={cn(
        "flex-shrink-0 rounded-full bg-muted flex items-center justify-center overflow-hidden",
        sizeClasses[size],
        className
      )}
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 200, damping: 15 }}
      whileHover={{ scale: 1.05 }}
      title={displayName}
    >
      {avatar ? (
        <motion.img
          src={avatar}
          alt={displayName}
          className="w-full h-full object-cover"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.3 }}
          onError={(e: React.SyntheticEvent<HTMLImageElement, Event>) => {
            // Fallback to icon if image fails to load
            const target = e.currentTarget;
            target.style.display = "none";
            target.nextElementSibling?.classList.remove("hidden");
          }}
        />
      ) : null}

      <div
        className={cn(
          "flex items-center justify-center",
          avatar ? "hidden" : "",
          isUser ? "text-primary" : "text-muted-foreground"
        )}
      >
        {isUser ? (
          <User className={iconSizes[size]} />
        ) : (
          <Bot className={iconSizes[size]} />
        )}
      </div>
    </motion.div>
  );
}

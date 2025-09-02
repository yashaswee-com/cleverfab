import { MessageCircle, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface CleverFABButtonProperties {
  onClick: () => void;
  isOpen: boolean;
}

export function CleverFABButton({
  onClick,
  isOpen,
}: CleverFABButtonProperties) {
  // Detect platform for keyboard shortcut
  const isMac =
    typeof navigator !== "undefined" &&
    navigator.platform.toUpperCase().includes("MAC");
  const shortcutKey = isMac ? "⌘" : "Ctrl";

  return (
    <div className="flex flex-col items-center gap-1">
      <button
        onClick={onClick}
        className={cn(
          "clever-fab-button",
          isOpen && "bg-destructive hover:bg-destructive/90"
        )}
        aria-label={isOpen ? "Close chat" : "Open chat"}
        title={isOpen ? "Close chat" : "Open chat"}
      >
        {isOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <MessageCircle className="h-6 w-6" />
        )}

        {/* Notification badge */}
        {!isOpen && (
          <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center animate-pulse">
            !
          </span>
        )}
      </button>

      {/* Keyboard shortcut label */}
      <span className="clever-fab-shortcut-label">{shortcutKey} + B</span>
    </div>
  );
}

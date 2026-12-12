import { type FC, useEffect } from "react";
import { Check } from "lucide-react";

export interface ToastMessage {
  /** Changes for every new message, so a repeat restarts the timer */
  id: number;
  text: string;
}

interface ToastProps {
  message: ToastMessage | null;
  onDone: () => void;
  /** How long a message stays up (ms) */
  duration?: number;
}

/** A brief status message at the bottom of the screen, announced politely. */
const Toast: FC<ToastProps> = ({ message, onDone, duration = 2200 }) => {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onDone, duration);
    return () => clearTimeout(timer);
  }, [message, onDone, duration]);

  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-0 z-50">
      {message && (
        <div
          key={message.id}
          className="toast-in absolute left-1/2 -translate-x-1/2 bottom-[max(1.5rem,env(safe-area-inset-bottom))] flex items-center gap-2 px-4 py-2.5 text-sm text-ink-1 bg-surface-3/90 backdrop-blur-md border border-line-strong shadow-[0_12px_40px_-12px_black]"
        >
          <Check className="w-4 h-4 text-accent-ink" strokeWidth={2.5} aria-hidden="true" />
          {message.text}
        </div>
      )}
    </div>
  );
};

export default Toast;

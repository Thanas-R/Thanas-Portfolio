import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type BackButtonProps = {
  /** Keycap label. The 404 uses "Esc". */
  label?: string;
  onClick?: () => void;
  className?: string;
  ariaLabel?: string;
  disabled?: boolean;
};

/* A physical Esc keycap: dark bevel, raised lip, and a real press travel. */
export function BackButton({
  label = "Esc",
  onClick,
  className,
  ariaLabel,
  disabled,
}: BackButtonProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel ?? label}
      className={cn("nf-back group", className)}
    >
      <span className="nf-back-label">{label}</span>
    </Button>
  );
}

"use client";

import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface AIButtonProps {
  onClick: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  variant?: "default" | "outline" | "secondary" | "ghost";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
}

export function AIButton({
  onClick,
  isLoading = false,
  disabled = false,
  children,
  variant = "outline",
  size = "sm",
  className,
}: AIButtonProps) {
  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      onClick={onClick}
      disabled={isLoading || disabled}
      className={cn("gap-2", className)}
    >
      <Sparkles className={cn("h-4 w-4", isLoading && "animate-spin")} />
      {isLoading ? "Processing..." : children}
    </Button>
  );
}

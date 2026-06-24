"use client";

import { useEffect } from "react";

interface UseDismissibleLayerOptions {
  open?: boolean;
  onClose: () => void;
  lockBodyScroll?: boolean;
}

export default function useDismissibleLayer({
  open = true,
  onClose,
  lockBodyScroll = true,
}: UseDismissibleLayerOptions) {
  useEffect(() => {
    if (!open) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, open]);

  useEffect(() => {
    if (!open || !lockBodyScroll) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [lockBodyScroll, open]);
}

"use client";

import { Icon } from "@/components/ui/icon";
import { toggleColorMode } from "@/lib/color-mode";

export function ModeToggle() {
  return (
    <button
      type="button"
      onClick={toggleColorMode}
      className="needs-script grid size-12 shrink-0 place-items-center rounded-md border border-grey-500 transition-colors duration-150 hover:bg-accent"
    >
      <Icon name="moon" className="mode-light size-5" />
      <Icon name="sun" className="mode-dark size-5" />
      <span className="mode-light sr-only">Pornește tema întunecată</span>
      <span className="mode-dark sr-only">Pornește tema luminoasă</span>
    </button>
  );
}

"use client";

import { useEffect, useState } from "react";

import { site } from "@/config/site";
import { ui } from "@/content/ui";

const SHOW_AFTER_PX = 240;

export function MobileCallButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => setVisible(window.scrollY > SHOW_AFTER_PX);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <a
      href={`tel:${site.contact.phone}`}
      aria-hidden={!visible}
      tabIndex={visible ? undefined : -1}
      className={`focus-on-primary fixed right-4 bottom-4 left-4 z-[60] hidden h-14 items-center justify-center rounded-[3px] bg-primary text-[17px] font-semibold text-white shadow-[0_12px_32px_-12px_rgba(22,24,27,0.5)] motion-safe:transition-[transform,opacity] motion-safe:duration-300 motion-safe:ease-out hover:bg-primary-hover max-[980px]:flex print:hidden ${
        visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      {ui.mobileCall} · {site.contact.phoneDisplay}
    </a>
  );
}

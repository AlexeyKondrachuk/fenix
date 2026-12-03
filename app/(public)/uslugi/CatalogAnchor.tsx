"use client";

import { useEffect } from "react";

export default function CatalogAnchor() {
  useEffect(() => {
    function revealGroup() {
      if (!window.location.hash) return;
      let id: string;
      try {
        id = decodeURIComponent(window.location.hash.slice(1));
      } catch {
        return;
      }
      const target = document.getElementById(id);
      const group = target?.closest<HTMLDetailsElement>("details[data-catalog-group]");
      if (!group || !target) return;
      const needsScroll = !group.open || target === group;
      group.open = true;
      if (needsScroll) (target === group ? group.querySelector("summary") : target)?.scrollIntoView();
    }

    revealGroup();
    window.addEventListener("hashchange", revealGroup);
    return () => window.removeEventListener("hashchange", revealGroup);
  }, []);

  return null;
}

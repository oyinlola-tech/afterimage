"use client";

import { useEffect, useRef, useState } from "react";
import { NAVIGATION } from "../../content/site";
import { SmartLink } from "../button-link";
import { Icon } from "../icon";

export function DesktopNav() {
  const [open, setOpen] = useState<string | null>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(null);
    const onClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  const enter = (label: string) => {
    window.clearTimeout(closeTimer.current);
    setOpen(label);
  };
  const leave = () => {
    closeTimer.current = window.setTimeout(() => setOpen(null), 150);
  };

  return (
    <nav aria-label="Main" className="main-nav" ref={rootRef} onMouseLeave={leave}>
      <ul className="main-nav-list">
        {NAVIGATION.map((entry) => (
          <li
            key={entry.label}
            className="main-nav-item"
            onMouseEnter={() => (entry.groups ? enter(entry.label) : leave())}
          >
            {entry.groups ? (
              <button
                type="button"
                className="main-nav-trigger"
                aria-expanded={open === entry.label}
                data-state={open === entry.label ? "open" : "closed"}
                onClick={() => setOpen(open === entry.label ? null : entry.label)}
              >
                {entry.label}
              </button>
            ) : (
              <SmartLink href={entry.href ?? "#"} className="main-nav-trigger">
                {entry.label}
              </SmartLink>
            )}
            {entry.groups ? (
              <div
                className="mega-menu"
                data-open={open === entry.label}
                onMouseEnter={() => enter(entry.label)}
              >
                {entry.groups.map((group) => (
                  <div key={group.label} className="mega-group">
                    <p className="mega-group-label">{group.label}</p>
                    <ul>
                      {group.items.map((item) => (
                        <li key={item.label}>
                          <SmartLink
                            href={item.href}
                            className="mega-item"
                            onClick={() => setOpen(null)}
                          >
                            <span className="mega-icon">
                              <Icon name={item.icon ?? "sparkles"} size={16} />
                            </span>
                            <span>
                              <span className="mega-title">{item.label}</span>
                              {item.description ? (
                                <span className="mega-desc">{item.description}</span>
                              ) : null}
                            </span>
                          </SmartLink>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </nav>
  );
}

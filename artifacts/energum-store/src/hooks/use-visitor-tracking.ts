import { useEffect, useRef } from "react";
import { useLocation } from "wouter";

function getSessionId(): string {
  let id = sessionStorage.getItem("_eid");
  if (!id) {
    id = Math.random().toString(36).slice(2) + Date.now().toString(36);
    sessionStorage.setItem("_eid", id);
  }
  return id;
}

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

export function useVisitorTracking() {
  const [location] = useLocation();
  const lastTracked = useRef<string>("");

  useEffect(() => {
    if (lastTracked.current === location) return;
    lastTracked.current = location;

    const payload = {
      sessionId: getSessionId(),
      pagePath: location,
      referrer: document.referrer || null,
    };

    fetch(`${BASE}/api/visitors/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    }).catch(() => {});
  }, [location]);
}

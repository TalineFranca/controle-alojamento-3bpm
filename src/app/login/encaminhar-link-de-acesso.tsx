"use client";

import { useEffect } from "react";

export function EncaminharLinkDeAcesso() {
  useEffect(() => {
    const { hash } = window.location;
    if (hash.includes("access_token=") || hash.includes("error_code=")) {
      window.location.replace(`/auth/confirmar${hash}`);
    }
  }, []);

  return null;
}

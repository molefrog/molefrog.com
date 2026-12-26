"use client";

import { useEffect } from "react";
import { bind } from "cuelume";
import { installClassicSounds } from "./classicSounds";

/**
 * Wires up all `data-cuelume-*` interaction sound attributes across the site.
 * Listeners are delegated on the document, so dynamically mounted elements
 * work without rebinding.
 */
export const CuelumeSounds = () => {
  useEffect(() => {
    const restore = installClassicSounds();
    const unbind = bind();
    return () => {
      unbind();
      restore();
    };
  }, []);

  return null;
};

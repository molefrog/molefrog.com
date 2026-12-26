"use client";

import {
  isValidElement,
  useCallback,
  useRef,
  useEffect,
  useState,
  memo,
  ReactElement,
  ReactNode,
  ComponentProps,
} from "react";
import { createPortal } from "react-dom";
import clsx from "clsx";
import Image, { StaticImageData } from "next/image";
import useMouse from "@react-hook/mouse-position";
import { useLockBodyScroll } from "react-use";
import Marquee from "react-fast-marquee";
import { play } from "cuelume";

import WonderingEyes from "../WonderingEyes";

const PREVIEW_W = 480;
const PREVIEW_DELAY = 150;
const MARGIN = 12;

type PreferPosition = "above" | "below" | "left" | "right";
type ImageSrc = ComponentProps<typeof Image>["src"];

interface MediaData {
  image?: ImageSrc;
  video?: string;
  format?: string;
  aspectRatio?: number | "auto";
  description?: string;
  tags?: string | string[];
  link?: string;
}

interface PopoverProps {
  mousePosition?: any; // Using any for compatibility with @react-hook/mouse-position
  anchorElement?: HTMLElement | null;
  media: MediaData;
  prefer?: PreferPosition;
  modal?: boolean;
}

interface ShowcaseProps {
  children: ReactElement;
  media: MediaData;
  prefer?: PreferPosition;
}

interface ShowcaseLinkProps {
  children: ReactNode;
  prefer?: PreferPosition;
  href?: string;
  media?: MediaData;
  className?: string;
  [key: string]: any;
}

const shouldUseModalDialog = (): boolean => {
  if (typeof window === "undefined") return false;

  const isMobile = window.matchMedia("(max-width: 640px)").matches;
  const isTouch = window.matchMedia("(pointer: coarse)").matches;
  return isMobile || isTouch;
};

const Popover = ({ mousePosition, anchorElement, media, prefer, modal = false }: PopoverProps) => {
  const [loadingState, setLoadingState] = useState<"init" | "placeholder" | "loaded">(
    modal ? "placeholder" : "init"
  );

  useEffect(() => {
    if (loadingState !== "init") return;
    const timer = window.setTimeout(() => setLoadingState("placeholder"), PREVIEW_DELAY);
    return () => window.clearTimeout(timer);
  }, [loadingState]);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoadingState("loaded"), 2000);
    return () => window.clearTimeout(timer);
  }, []);

  const handleResourceLoaded = () => {
    setLoadingState("loaded");
  };

  let aspectRatio: number = 1.5;

  if (media.aspectRatio === "auto") {
    if (
      typeof media.image === "object" &&
      media.image &&
      "width" in media.image &&
      "height" in media.image
    ) {
      const staticImg = media.image as StaticImageData;
      aspectRatio = staticImg.width / staticImg.height;
    }
  } else if (typeof media.aspectRatio === "number") {
    aspectRatio = media.aspectRatio;
  }

  const position = modal
    ? {} // static dialog
    : calculatePopoverPosition(
        anchorElement!,
        mousePosition!,
        prefer || "above",
        PREVIEW_W,
        PREVIEW_W / aspectRatio,
        MARGIN
      );

  const tags = [media.tags ?? []].flat(); // ["a", "b"] or "b"

  return (
    <div
      className={clsx("showcase__popover", {
        "showcase__popover--hidden": loadingState === "init",
        "showcase__popover--modal": modal,
      })}
      style={{ ...position, "--aspect-ratio": aspectRatio } as React.CSSProperties}
    >
      <div className="showcase__media">
        {media.image && (
          <Image
            src={media.image}
            alt={media.description || "Project preview"}
            fill
            className="showcase__img"
            onLoad={handleResourceLoaded}
          />
        )}

        {media.video && (
          <video
            className="showcase__video"
            onCanPlayThrough={handleResourceLoaded}
            autoPlay
            loop
            muted
            playsInline
          >
            <source src={media.video} type={media.format ?? "video/mp4"} />
          </video>
        )}
      </div>

      {loadingState === "placeholder" && (
        <div className="showcase__placeholder">
          <WonderingEyes />
        </div>
      )}

      {media?.description && (
        <div className="showcase__description">
          <Marquee
            speed={loadingState === "loaded" ? 40 : 0}
            gradient
            gradientWidth={24}
            gradientColor="rgb(14, 62, 250)"
          >
            <div className="showcase__marquee">
              {tags.map((tag) => (
                <span key={tag} className="showcase__tag">
                  {tag}
                </span>
              ))}
              {media.description}
            </div>
          </Marquee>
        </div>
      )}
    </div>
  );
};

const getURLHost = (url: string): string => {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
};

const Showcase = ({ children, media, prefer = "above" }: ShowcaseProps) => {
  const ref = useRef<HTMLElement>(null);
  const hoverScrollY = useRef<number | null>(null);
  const cancelHoverCue = () => {
    hoverScrollY.current = null;
  };

  const [Wrap] = useState(() =>
    memo(function W() {
      // `children` can be a lazy reference rather than a materialized element
      // (React 19 hands those out when an element crosses the RSC boundary),
      // so instead of cloning a ref into it, capture the anchor node from a
      // layout-neutral wrapper
      return (
        <span
          style={{ display: "contents" }}
          onPointerMove={(event) => {
            if (event.pointerType === "mouse" && !event.buttons) {
              hoverScrollY.current = window.scrollY;
            }
          }}
          onPointerLeave={cancelHoverCue}
          onPointerDown={cancelHoverCue}
          ref={(span) => {
            ref.current = (span?.firstElementChild as HTMLElement | null) ?? null;
          }}
        >
          {children}
        </span>
      );
    })
  );

  const pos = useMouse(ref as React.RefObject<HTMLElement>, { enterDelay: 0, leaveDelay: 0, fps: 60 });
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  /* Static modal dialog, on mobiles and small screens */
  const isStatic = shouldUseModalDialog();
  const [staticDialogOpen, setStaticDialogOpen] = useState(false);

  // Only a real mouse move arms the cue. Scrolling can put a preview under
  // a stationary pointer, and cached media can load even on a quick pass.
  useEffect(() => {
    if (isStatic || !pos.isOver) return;
    const timer = window.setTimeout(() => {
      if (hoverScrollY.current === window.scrollY) {
        play("open", { emphasis: "subtle", volume: 0.5 });
      }
    }, PREVIEW_DELAY);
    return () => window.clearTimeout(timer);
  }, [isStatic, pos.isOver]);

  const closeDialog = useCallback(() => {
    play("close", { emphasis: "subtle" });
    setStaticDialogOpen(false);
  }, []);
  const handleBackdropClick = (event: React.MouseEvent) => {
    if (event.target === event.currentTarget) closeDialog();
  };
  useEffect(() => {
    if (!isStatic || !staticDialogOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeDialog();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isStatic, staticDialogOpen, closeDialog]);

  useLockBodyScroll(isHydrated && isStatic && staticDialogOpen);

  // when in static mode, open the dialog on click
  useEffect(() => {
    if (isStatic && ref.current) {
      const handleAnchorClick = (event: Event) => {
        event.preventDefault();
        play("open", { emphasis: "subtle" });
        setStaticDialogOpen(true);
      };

      const el = ref.current;

      el.addEventListener("click", handleAnchorClick);
      return () => el.removeEventListener("click", handleAnchorClick);
    }
  }, [isStatic]);

  // lazy children can't be introspected for an href, read it off the anchor
  // node instead (set by the time the static dialog opens)
  const childHref = isValidElement(children)
    ? (children.props as { href?: string }).href
    : (ref.current?.getAttribute("href") ?? undefined);
  const url = childHref || media?.link;

  return (
    <>
      {isHydrated &&
        createPortal(
          <>
            {!isStatic && pos.isOver && (
              <Popover
                mousePosition={pos}
                anchorElement={ref.current}
                prefer={prefer}
                media={media}
              />
            )}
            {isStatic && staticDialogOpen && (
              <div
                className="showcase__static-backdrop"
                role="presentation"
                onClick={handleBackdropClick}
              >
                <Popover modal media={media} />

                {url && (
                  <a href={url} className="showcase__modal-button">
                    {getURLHost(url)} ↗
                  </a>
                )}
              </div>
            )}
          </>,
          document.body
        )}
      <Wrap />
    </>
  );
};

const calculatePopoverPosition = (
  element: HTMLElement,
  pos: any, // Using any for compatibility with @react-hook/mouse-position
  preferredPosition: PreferPosition,
  popoverWidth: number,
  popoverHeight: number,
  margin: number
) => {
  const { clientX, clientY, x, y } = pos;

  const elementWidth = element.offsetWidth;
  const elementHeight = element.offsetHeight;

  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;

  const popoverLeft = clientX + elementWidth / 2 - popoverWidth / 2;
  const popoverTop = clientY - popoverHeight / 2;

  const positions = {
    above: {
      fits: clientY - popoverHeight - y - margin >= 0,
      coords: { top: clientY - popoverHeight - y - margin, left: popoverLeft },
    },

    right: {
      fits: clientX + (elementWidth - x) + margin + popoverWidth <= viewportWidth,
      coords: { top: popoverTop, left: clientX + (elementWidth - x) + margin },
    },

    below: {
      fits: clientY + (elementHeight - y) + margin + popoverHeight <= viewportHeight,
      coords: { top: clientY + (elementHeight - y) + margin, left: popoverLeft },
    },

    left: {
      fits: clientX - popoverWidth - x - margin >= 0,
      coords: { top: popoverTop, left: clientX - popoverWidth - x - margin },
    },
  };

  const keys = Object.keys(positions) as PreferPosition[];
  let i = keys.indexOf(preferredPosition);
  if (i === -1) i = 0;

  const chosenKey =
    [...keys.slice(i), ...keys.slice(0, i)].filter((k) => positions[k].fits)[0] || keys[0];

  return positions[chosenKey].coords;
};

export default Showcase;

export const ShowcaseLink = ({
  children,
  prefer = "above",
  href,
  media = {},
  ...props
}: ShowcaseLinkProps) => {
  const link = media.link || href;

  return (
    <Showcase media={media} prefer={prefer}>
      <a {...props} className={clsx("solid-link", props.className)} href={link}>
        {children}
      </a>
    </Showcase>
  );
};

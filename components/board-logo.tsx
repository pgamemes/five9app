"use client";

import Image from "next/image";
import { useCallback, useState } from "react";
import type { Board } from "@/lib/requests/types";

/**
 * Logo sizes. Every logo's visible artwork is scaled to fit the same box,
 * shaped like the UpSwing logo: wide wordmarks fill its width, tall crests and
 * heads fill its height.
 */
const SIZES = {
  md: { width: 122, height: 56 },
  lg: { width: 165, height: 76 },
} as const;

type Fit = (typeof SIZES)[keyof typeof SIZES];

/** The visible part of an image, as fractions of its full size. */
type Bounds = { x: number; y: number; w: number; h: number };

const WHOLE: Bounds = { x: 0, y: 0, w: 1, h: 1 };

/** Finds the artwork inside any clear margins the uploaded file has. */
function visibleBounds(img: HTMLImageElement): Bounds {
  const scale = Math.min(1, 400 / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  try {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return WHOLE;
    ctx.drawImage(img, 0, 0, w, h);
    const { data } = ctx.getImageData(0, 0, w, h);
    let [x0, y0, x1, y1] = [w, h, -1, -1];
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        if (data[(y * w + x) * 4 + 3] < 24) continue;
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
    }
    if (x1 < 0) return WHOLE;
    return { x: x0 / w, y: y0 / h, w: (x1 - x0 + 1) / w, h: (y1 - y0 + 1) / h };
  } catch {
    // The browser wouldn't let us read the pixels: size by the whole file.
    return WHOLE;
  }
}

/** Where to draw the full image so its artwork fills the box. */
function fitArtwork(img: HTMLImageElement, fit: Fit) {
  const b = visibleBounds(img);
  const scale = Math.min(fit.width / (img.naturalWidth * b.w), fit.height / (img.naturalHeight * b.h));
  const width = img.naturalWidth * scale;
  const height = img.naturalHeight * scale;
  return { width, height, left: -b.x * width, top: -b.y * height, artWidth: b.w * width, artHeight: b.h * height };
}

type LogoBoard = Pick<Board, "name" | "logoDarkUrl" | "logoLightUrl" | "logoDarkTint" | "logoLightTint">;

/**
 * One logo image. With a tint, the image's shape is painted in that single
 * colour (via a CSS mask), so one SVG or transparent PNG can be white in dark
 * mode and black in light mode. Pass `height` for a fixed height, or `fit` to
 * scale its visible artwork to a box.
 */
export function LogoImage({
  src,
  alt,
  height,
  fit,
  tint,
  className = "",
}: {
  src: string;
  alt: string;
  height?: number;
  fit?: Fit;
  tint: string | null;
  className?: string;
}) {
  const isSvg = /\.svg(\?|$)/i.test(src);
  const [size, setSize] = useState<ReturnType<typeof fitArtwork> | null>(null);

  // Reading the pixels needs a CORS request; if the file's host refuses it, load the image plainly.
  const [cors, setCors] = useState(true);

  const measure = useCallback(
    (img: HTMLImageElement | null) => {
      if (!fit || !img || !img.complete || !img.naturalWidth || !img.naturalHeight) return;
      setSize(fitArtwork(img, fit));
    },
    [fit],
  );

  const baseHeight = height ?? fit?.height ?? 40;
  // Until the proportions are known (fit mode), keep the image invisible so nothing jumps.
  const style = size
    ? { position: "absolute" as const, height: size.height, width: size.width, left: size.left, top: size.top, maxWidth: "none" }
    : { height: baseHeight, width: "auto" as const };
  const hidden = fit && !size;

  const image = (
    <Image
      alt={tint ? "" : alt}
      aria-hidden={tint ? true : undefined}
      className={`max-w-full object-contain ${tint || hidden ? "invisible" : ""} ${tint || fit ? "" : className}`}
      crossOrigin={fit && cors ? "anonymous" : undefined}
      height={baseHeight}
      key={String(cors)}
      onError={() => setCors(false)}
      onLoad={(e) => measure(e.currentTarget)}
      ref={measure}
      src={src}
      style={style}
      unoptimized={isSvg}
      width={baseHeight * 4}
    />
  );
  if (!tint && !fit) return image;
  const maskSize = size ? `${size.width}px ${size.height}px` : "contain";
  const maskPosition = size ? `${size.left}px ${size.top}px` : "center";
  return (
    <span
      aria-label={tint ? alt : undefined}
      className={`relative inline-flex max-w-full ${size ? "shrink-0 overflow-hidden" : ""} ${className}`}
      role={tint ? "img" : undefined}
      style={size ? { width: size.artWidth, height: size.artHeight } : undefined}
    >
      {image}
      {tint && !hidden ? (
        <span
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            backgroundColor: tint,
            maskImage: `url("${src}")`,
            maskSize,
            maskRepeat: "no-repeat",
            maskPosition,
            WebkitMaskImage: `url("${src}")`,
            WebkitMaskSize: maskSize,
            WebkitMaskRepeat: "no-repeat",
            WebkitMaskPosition: maskPosition,
          }}
        />
      ) : null}
    </span>
  );
}

/**
 * A board's logo: the dark-mode version in dark mode and the light-mode version
 * in light mode, each in its chosen colour. With only one uploaded, that file is
 * used in both modes. Sits in a fixed-height row so cards line up.
 */
export function BoardLogo({ board, size = "md" }: { board: LogoBoard; size?: keyof typeof SIZES }) {
  const dark = board.logoDarkUrl ?? board.logoLightUrl;
  const light = board.logoLightUrl ?? board.logoDarkUrl;
  if (!dark || !light) return null;
  const fit = SIZES[size];
  const alt = `${board.name} logo`;
  const same = dark === light && board.logoDarkTint === board.logoLightTint;
  return (
    <span className="inline-flex max-w-full shrink-0 items-center" style={{ height: fit.height }}>
      {same ? (
        <LogoImage alt={alt} fit={fit} src={dark} tint={board.logoDarkTint} />
      ) : (
        <>
          <LogoImage alt={alt} className="logo-on-dark" fit={fit} src={dark} tint={board.logoDarkTint} />
          <LogoImage alt={alt} className="logo-on-light" fit={fit} src={light} tint={board.logoLightTint} />
        </>
      )}
    </span>
  );
}

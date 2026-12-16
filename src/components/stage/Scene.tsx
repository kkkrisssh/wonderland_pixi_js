"use client";

import { type CSSProperties, type ReactNode, type Ref } from "react";

/** Prototype stage size. Scene layers are laid out in these units. */
export const SCENE_W = 1920;
export const SCENE_H = 1080;

interface SceneProps {
  /** Size of the screen's own art, so the 1920 x 1080 scene stretches onto it like the prototype stage. */
  w: number;
  h: number;
  /** Section id; the scene styles in scenes.css are keyed to it (terms, welcome, nickname, ...). */
  id: string;
  /** Extra state classes on the section (the prototype's "on", "tgo", "wopen", ...). */
  className?: string;
  /** Generated decorative markup (see features/onboarding/scenes/sceneHtml.ts). */
  html?: string;
  style?: CSSProperties;
  sectionRef?: Ref<HTMLElement>;
  children?: ReactNode;
}

/**
 * The animated layer of a screen: characters, butterflies, birds, sparkles.
 * It is decorative only (aria-hidden, no pointer events); real controls sit above it.
 */
export function Scene({ w, h, id, className, html, style, sectionRef, children }: SceneProps) {
  return (
    <div className="scene-box" aria-hidden style={{ transform: `scale(${w / SCENE_W}, ${h / SCENE_H})` }}>
      {html !== undefined ? (
        <section
          ref={sectionRef}
          id={id}
          className={`on ${className ?? ""}`}
          style={style}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <section ref={sectionRef} id={id} className={`on ${className ?? ""}`} style={style}>
          {children}
        </section>
      )}
    </div>
  );
}

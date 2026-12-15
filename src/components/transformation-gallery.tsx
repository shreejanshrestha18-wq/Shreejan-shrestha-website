"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import type { Transformation } from "@/types";

function ComparisonImage({
  entry,
  expanded = false,
}: {
  entry: Transformation;
  expanded?: boolean;
}) {
  const sizes = expanded
    ? "(max-width: 1120px) 100vw, 1120px"
    : "(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 33vw";

  if (entry.comparison) {
    return (
      <Image
        src={entry.comparison}
        alt={entry.alt || `${entry.name}, before-and-after comparison`}
        fill
        sizes={sizes}
        className="transformation-image"
      />
    );
  }

  return (
    <div className="transformation-pair">
      {[
        { src: entry.before, label: "Before" },
        { src: entry.after, label: "After" },
      ].map(({ src, label }) => (
        <div className="transformation-pair-image" key={label}>
          <Image
            src={src!}
            alt={`${entry.name}, ${label.toLowerCase()} coaching`}
            fill
            sizes={expanded ? "50vw" : "(max-width: 640px) 50vw, 17vw"}
            className="transformation-image"
          />
          <span className="transformation-pair-label">{label}</span>
        </div>
      ))}
    </div>
  );
}

export function TransformationGallery({
  entries,
}: {
  entries: Transformation[];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const active = entries[activeIndex];

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  function open(index: number) {
    setActiveIndex(index);
    dialog.current?.showModal();
    setIsOpen(true);
  }

  function navigate(direction: number) {
    setActiveIndex(
      (index) => (index + direction + entries.length) % entries.length,
    );
  }

  if (!active) return null;

  return (
    <>
      <div className="transformation-grid">
        {entries.map((entry, index) => (
          <article className="transformation-card" key={entry.id}>
            <button
              type="button"
              className="transformation-open"
              aria-label={`View ${entry.name.toLowerCase()}`}
              aria-haspopup="dialog"
              onClick={() => open(index)}
            >
              <ComparisonImage entry={entry} />
              <span className="transformation-expand">
                <Expand size={14} /> View comparison
              </span>
            </button>
            <div className="transformation-caption">
              <div className="transformation-card-heading">
                <h3>{entry.name}</h3>
                <span className="transformation-index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              {(entry.goal || entry.duration) && (
                <p className="transformation-meta">
                  {[entry.goal, entry.duration].filter(Boolean).join(" · ")}
                </p>
              )}
              {entry.story && <p>{entry.story}</p>}
              {entry.verification && (
                <p className="transformation-notes">
                  Progress notes: {entry.verification}
                </p>
              )}
            </div>
          </article>
        ))}
      </div>

      <dialog
        ref={dialog}
        className="transformation-lightbox"
        aria-labelledby="comparison-title"
        aria-describedby="comparison-note"
        onClose={() => setIsOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            navigate(event.key === "ArrowRight" ? 1 : -1);
          }
        }}
      >
        <div className="transformation-lightbox-header">
          <div>
            <h3 id="comparison-title">{active.name}</h3>
            {active.duration && <p>{active.duration}</p>}
          </div>
          <button
            type="button"
            className="transformation-control"
            aria-label="Close comparison"
            onClick={() => dialog.current?.close()}
          >
            <X size={22} />
          </button>
        </div>
        <div className="transformation-lightbox-image">
          <ComparisonImage entry={active} expanded />
        </div>
        <div className="transformation-lightbox-footer">
          <button
            type="button"
            className="transformation-control"
            aria-label="Previous comparison"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={19} />
          </button>
          <p aria-live="polite">
            {activeIndex + 1} / {entries.length}
          </p>
          <button
            type="button"
            className="transformation-control"
            aria-label="Next comparison"
            onClick={() => navigate(1)}
          >
            <ArrowRight size={19} />
          </button>
        </div>
        <p id="comparison-note" className="transformation-lightbox-note">
          Individual results vary. Dates and weights are labels from the
          supplied photos.
        </p>
      </dialog>
    </>
  );
}

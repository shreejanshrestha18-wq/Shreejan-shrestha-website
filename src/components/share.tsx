"use client";
import { useState } from "react";
import { Share2, Link as LinkIcon } from "lucide-react";
export function Share({ title, url }: { title: string; url: string }) {
  const [message, setMessage] = useState("Copy link");
  return (
    <div className="share-buttons">
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setMessage("Link copied");
          } catch {
            setMessage("Copy from your address bar");
          }
        }}
      >
        <LinkIcon size={13} />
        {message}
      </button>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Share2 size={13} />
        Share article
      </a>
      {typeof navigator !== "undefined" && !!navigator.share && (
        <button onClick={() => navigator.share({ title, url }).catch(() => {})}>
          More options
        </button>
      )}
    </div>
  );
}

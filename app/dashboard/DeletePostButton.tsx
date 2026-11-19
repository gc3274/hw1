"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { deletePost } from "@/app/dashboard/actions";
import Spinner from "@/components/Spinner";
import { button, focusRing } from "@/components/ui";

// Sits on top of a post tile, beside its link rather than inside it, so the
// click never opens the post. Hidden until hover or focus where there's a
// mouse; always shown on touch screens, which can't hover.
export default function DeletePostButton({ imageId }: { imageId: string }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (confirming) cancelRef.current?.focus();
  }, [confirming]);

  function close() {
    setConfirming(false);
    setError(null);
    // Back to the X, so keyboard users don't lose their place
    requestAnimationFrame(() => openRef.current?.focus());
  }

  function confirm() {
    setError(null);
    startTransition(async () => {
      const result = await deletePost(imageId);
      // On success the dashboard re-renders without this tile
      if (!result.ok) setError(result.error);
    });
  }

  if (!confirming) {
    return (
      <button
        ref={openRef}
        type="button"
        aria-label="Delete post"
        onClick={() => setConfirming(true)}
        className={`absolute top-2 right-2 z-10 flex size-8 cursor-pointer items-center justify-center rounded-full bg-red-500 text-white shadow-lg transition-[opacity,background-color] duration-150 hover:bg-red-600 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100 motion-reduce:transition-none ${focusRing}`}
      >
        <svg viewBox="0 0 24 24" className="size-4" fill="none" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </button>
    );
  }

  return (
    <div
      role="alertdialog"
      aria-labelledby={`delete-${imageId}`}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !pending) close();
      }}
      className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-2xl bg-ink/85 p-4 text-center backdrop-blur-sm"
    >
      <p id={`delete-${imageId}`} className="text-sm font-medium">
        Delete this post and its roasts?
      </p>
      <p className="text-xs text-muted">Votes on its roasts go too. This can’t be undone.</p>
      <div className="flex flex-wrap justify-center gap-2">
        <button
          ref={cancelRef}
          type="button"
          onClick={close}
          disabled={pending}
          className={button("secondary", "sm")}
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={confirm}
          disabled={pending}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-full bg-red-500 px-3.5 py-1.5 text-sm font-medium text-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none ${focusRing}`}
        >
          {pending ? (
            <>
              <Spinner /> Deleting…
            </>
          ) : (
            "Delete"
          )}
        </button>
      </div>
      <p role="status" className="text-xs text-rose empty:hidden">
        {error}
      </p>
    </div>
  );
}

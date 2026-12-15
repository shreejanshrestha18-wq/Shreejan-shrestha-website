"use client";
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="container section">
      <h1 className="text-5xl">LET’S TRY THAT AGAIN.</h1>
      <p className="my-6">Something interrupted this page. Please retry.</p>
      <button className="button" onClick={reset}>
        Retry Page
      </button>
    </div>
  );
}

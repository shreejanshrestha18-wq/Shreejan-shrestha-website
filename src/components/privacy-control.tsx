"use client";
export function PrivacyControl() {
  return (
    <button
      className="button button-secondary my-6"
      onClick={() => {
        localStorage.removeItem("analytics-consent");
        window.location.reload();
      }}
    >
      Reset Analytics Preferences
    </button>
  );
}

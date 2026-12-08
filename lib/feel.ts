/** Ask the site for a sound and a buzz. See components/play/Feedback.tsx. */
export const feel = (kind: "win" | "miss" | "burst") => window.dispatchEvent(new CustomEvent("feel", { detail: kind }));

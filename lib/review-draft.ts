// Keeps the answers of the review form while a student logs in. They stay only
// in this browser tab, and are gone when the tab closes.

const key = "review-draft";

export type ReviewDraft = Record<string, string>;

export function saveDraft(form: FormData) {
  const answers = [...form].filter(
    // Browsers do not let a website keep the photo.
    ([name, value]) => name !== "proof" && typeof value === "string" && value,
  );
  try {
    sessionStorage.setItem(key, JSON.stringify(Object.fromEntries(answers)));
  } catch {
    // Some private windows do not allow this. The form still works.
  }
}

export function readDraft(): ReviewDraft | null {
  try {
    const draft: unknown = JSON.parse(sessionStorage.getItem(key) ?? "null");
    return draft && typeof draft === "object" ? (draft as ReviewDraft) : null;
  } catch {
    return null;
  }
}

export function clearDraft() {
  try {
    sessionStorage.removeItem(key);
  } catch {
    // Nothing was kept.
  }
}

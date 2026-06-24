export function extractThreadText() {
  const messageNodes = Array.from(document.querySelectorAll("[role='listitem'], .adn, .gs"));
  const text = messageNodes
    .map((node) => node.textContent?.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n\n");
  return text.slice(-12000);
}

export function findComposeBox() {
  const boxes = Array.from(document.querySelectorAll<HTMLElement>("[role='textbox'][g_editable='true'], div[aria-label='Message Body']"));
  return boxes.find((box) => isVisible(box)) ?? null;
}

export function insertDraftIntoCompose(draft: string) {
  const compose = findComposeBox();
  if (!compose) {
    throw new Error("Could not find an editable Gmail compose box. Open a reply box and try again.");
  }

  compose.focus();
  compose.innerText = draft;
  compose.dispatchEvent(new InputEvent("input", { inputType: "insertText", data: draft, bubbles: true }));
  return compose;
}

export function getComposeText() {
  return findComposeBox()?.innerText ?? "";
}

export function replaceSelectedText(replacement: string) {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0 || selection.toString().trim().length === 0) {
    throw new Error("Select text in the Gmail draft before using a rewrite control.");
  }
  const range = selection.getRangeAt(0);
  range.deleteContents();
  range.insertNode(document.createTextNode(replacement));
  selection.removeAllRanges();
}

export function getSelectedText() {
  return window.getSelection()?.toString() ?? "";
}

function isVisible(element: HTMLElement) {
  const rect = element.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

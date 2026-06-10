import type { DetectedField } from "@/types";

function simulateInput(
  el: HTMLInputElement | HTMLTextAreaElement,
  value: string
): void {
  const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    "value"
  )?.set;
  const nativeTextAreaValueSetter = Object.getOwnPropertyDescriptor(
    window.HTMLTextAreaElement.prototype,
    "value"
  )?.set;

  if (el.tagName.toLowerCase() === "textarea") {
    nativeTextAreaValueSetter?.call(el, value);
  } else {
    nativeInputValueSetter?.call(el, value);
  }

  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  el.dispatchEvent(new Event("blur", { bubbles: true }));
}

function fillSelect(el: HTMLSelectElement, value: string): void {
  const lowerValue = value.toLowerCase();
  for (const option of Array.from(el.options)) {
    if (option.text.toLowerCase().includes(lowerValue) ||
        option.value.toLowerCase().includes(lowerValue)) {
      el.value = option.value;
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return;
    }
  }
}

export async function fillField(field: DetectedField): Promise<boolean> {
  if (!field.value || !field.profileKey) return false;

  const el = field.element;

  try {
    el.focus();
    await new Promise((r) => setTimeout(r, 50));

    if (el.tagName.toLowerCase() === "select") {
      fillSelect(el as HTMLSelectElement, field.value);
    } else {
      simulateInput(
        el as HTMLInputElement | HTMLTextAreaElement,
        field.value
      );
    }

    // Highlight filled field briefly
    const original = el.style.outline;
    el.style.outline = "2px solid #22c55e";
    el.style.transition = "outline 0.3s";
    setTimeout(() => {
      el.style.outline = original;
    }, 1500);

    return true;
  } catch {
    return false;
  }
}

export async function fillAllFields(fields: DetectedField[]): Promise<number> {
  let filled = 0;
  const fillable = fields.filter((f) => f.profileKey && f.value);

  for (const field of fillable) {
    const success = await fillField(field);
    if (success) filled++;
    await new Promise((r) => setTimeout(r, 80));
  }

  return filled;
}

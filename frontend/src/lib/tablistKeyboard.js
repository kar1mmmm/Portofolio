/** Mengelola navigasi panah WAI-ARIA (ArrowLeft, ArrowRight, Home, End) untuk elemen role="tablist". */
export function handleTablistKeyDown(
  event,
  { index, count, buttonRefs, onSelect, stopPropagation = false }
) {
  if (count <= 1) return;

  let nextIndex = null;
  if (event.key === 'ArrowRight') nextIndex = (index + 1) % count;
  else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + count) % count;
  else if (event.key === 'Home') nextIndex = 0;
  else if (event.key === 'End') nextIndex = count - 1;

  if (nextIndex === null) return;

  event.preventDefault();
  if (stopPropagation) event.stopPropagation();
  onSelect(nextIndex);
  buttonRefs?.current?.[nextIndex]?.focus();
}

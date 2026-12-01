/**
 * Composes two event handlers so that the custom handler runs first.
 * If the custom handler calls `event.preventDefault()`, the default handler is skipped
 * unless `checkForDefaultPrevented = false`.
 */
export function composeEventHandlers<E extends { defaultPrevented: boolean }>(
  originalEventHandler?: (event: E) => void,
  ourEventHandler?: (event: E) => void,
  { checkForDefaultPrevented = true } = {}
) {
  return function handleEvent(event: E) {
    originalEventHandler?.(event);

    if (checkForDefaultPrevented === false || !event.defaultPrevented) {
      return ourEventHandler?.(event);
    }
  };
}

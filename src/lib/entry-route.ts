/* The route the visitor first landed on. Captured while the app boots, before
   the router ever navigates, so a page can tell whether it was the entry. */
const captured = typeof window === 'undefined' ? '/' : window.location.pathname;

export const entryPath = captured;

/* Every real page. Anything else falls through to the 404 room (App.tsx). */
const KNOWN_ROUTE = /^\/(?:$|projects(?:\/|$)|resume(?:\/|$)|blogs(?:\/|$)|turtle(?:\/|$)|cv$)/;

/* True when the visitor's very first URL was (or redirected to) the room. */
export const enteredOnRoom = !KNOWN_ROUTE.test(captured);

import { useLayoutEffect, useEffect } from 'react';
import { useTheme } from 'next-themes';
import RoomScene from '@/components/notfound/RoomScene';
import { enteredOnRoom } from '@/lib/entry-route';
import '@/styles/notfound.css';

const NotFound = () => {
  const { theme, resolvedTheme } = useTheme();

  /* The 404 is the room at night. If the visitor has no explicit theme and is
     following their system, this page leans dark; every other page keeps the
     system's own choice.
     When the room was the very first page, the lights stay off for the rest of
     the visit — leaving the room would otherwise flash back to the system's
     light theme mid-navigation. */
  useLayoutEffect(() => {
    if (theme !== 'system') return;

    const root = document.documentElement;
    root.classList.remove('light');
    root.classList.add('dark');
    root.style.colorScheme = 'dark';

    /* The system answer isn't known until hydration; leaving it unresolved
       just keeps the room dark until the effect runs again. */
    if (!resolvedTheme) return;

    const systemDark = resolvedTheme === 'dark';

    /* Keep it dark across pages only when the room was the entry point. */
    if (enteredOnRoom) return;

    return () => {
      root.classList.toggle('dark', systemDark);
      root.classList.toggle('light', !systemDark);
      root.style.colorScheme = systemDark ? 'dark' : 'light';
    };
  }, [theme, resolvedTheme]);

  /* The site-wide desktop zoom (html { zoom }) is meant for content pages.
     On the room it rescales the painted scene when the browser goes full
     screen, which crops the artwork. The room always wants a 1:1 viewport. */
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.add('nf-room-page');
    return () => root.classList.remove('nf-room-page');
  }, []);

  /* The room owns the whole viewport — no document scroll behind it. */
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  /* The tab should read as a proper 404, not just a bare number. */
  useEffect(() => {
    document.title = '404 Error Page';
    return () => {
      document.title = 'Thanas R';
    };
  }, []);

  /* The notch/status bar belongs to the room's near-black too. */
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    const root = document.documentElement;
    const body = document.body;
    const previousMeta = meta?.getAttribute('content') ?? null;
    const previousRoot = root.style.backgroundColor;
    const previousBody = body.style.backgroundColor;

    if (meta) meta.setAttribute('content', '#030707');
    root.style.backgroundColor = '#030707';
    body.style.backgroundColor = '#030707';

    return () => {
      if (meta && previousMeta) meta.setAttribute('content', previousMeta);
      root.style.backgroundColor = previousRoot;
      body.style.backgroundColor = previousBody;
    };
  }, []);

  return <RoomScene />;
};

export default NotFound;

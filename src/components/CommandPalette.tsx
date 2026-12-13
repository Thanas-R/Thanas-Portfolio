import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Home,
  FolderOpen,
  FileText,
  Mail,
  Sun,
  Moon,
  Newspaper,
  Heart,
  CornerDownLeft,
} from 'lucide-react';
import { BsTwitterX } from 'react-icons/bs';
import {
  SiGithub,
  SiGmail,
  SiInstagram,
  SiSpotify,
  SiMedium,
  SiDiscord,
  SiHuggingface,
  SiLinkedin,
} from 'react-icons/si';
import { useTheme } from 'next-themes';
import { projectsPageList as projects } from '@/components/ProjectsSection';
import { cn } from '@/lib/utils';

interface CommandItem {
  id: string;
  label: string;
  section: string;
  icon: React.ElementType;
  /** Project site favicon shown in place of the icon. */
  favicon?: { src: string; fallback: string };
  action: () => void;
}

/**
 * Favicon URLs for a project link: the site's own icon plus a fallback service.
 * Some hosts (Vercel, etc.) point their real icon elsewhere, so a project can
 * override `src` through `Project.favicon`.
 */
const faviconFor = (url?: string) => {
  if (!url) return undefined;
  try {
    const { hostname } = new URL(url);
    return {
      src: `https://${hostname}/favicon.ico`,
      fallback: `https://icons.duckduckgo.com/ip3/${hostname}.ico`,
    };
  } catch {
    return undefined;
  }
};

/*
 * Layout follows the Nautilus command palette (560px glass panel, compact
 * 14px rows, 9px uppercase section labels, muted keycaps). Sizes are absolute
 * pixels on purpose: the site root is 81%, so rem-based Tailwind sizing would
 * shrink the palette by 19%.
 */
const CommandPalette = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { resolvedTheme, setTheme } = useTheme();

  const close = useCallback(() => {
    setOpen(false);
    setQuery('');
    setActiveIndex(0);
  }, []);

  // Lock body scroll while keeping the scrollbar's space, so opening the
  // palette doesn't shift the page sideways when the scrollbar disappears.
  useEffect(() => {
    if (!open) return;

    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const previousOverflow = document.body.style.overflow;
    const previousPadding = document.body.style.paddingRight;

    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPadding;
    };
  }, [open]);

  const go = useCallback(
    (path: string) => {
      close();
      if (path.startsWith('mailto:')) {
        window.location.href = path;
      } else if (path.startsWith('http')) {
        window.open(path, '_blank');
      } else if (path.includes('#')) {
        navigate('/');
        setTimeout(() => {
          const id = path.split('#')[1];
          document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        }, 400);
      } else {
        navigate(path);
      }
    },
    [close, navigate],
  );

  const commands: CommandItem[] = useMemo(() => {
    const isDark = resolvedTheme === 'dark';
    const items: CommandItem[] = [
      // Navigation
      { id: 'home', label: 'Home', section: 'Navigate', icon: Home, action: () => go('/') },
      { id: 'projects', label: 'Projects', section: 'Navigate', icon: FolderOpen, action: () => go('/projects') },
      { id: 'blogs', label: 'Blogs', section: 'Navigate', icon: Newspaper, action: () => go('/blogs') },
      { id: 'resume', label: 'Resume', section: 'Navigate', icon: FileText, action: () => go('/resume') },
      { id: 'contact', label: 'Contact', section: 'Navigate', icon: Mail, action: () => go('/#contact') },
      { id: 'turtle', label: 'Siri (Turtle)', section: 'Navigate', icon: Heart, action: () => go('/turtle') },
      // Socials
      { id: 'social-github', label: 'GitHub', section: 'Socials', icon: SiGithub, action: () => go('https://github.com/Thanas-R') },
      { id: 'social-linkedin', label: 'LinkedIn', section: 'Socials', icon: SiLinkedin, action: () => go('https://www.linkedin.com/in/thanasr/') },
      { id: 'social-email', label: 'Email', section: 'Socials', icon: SiGmail, action: () => go('mailto:thanas5.rd@gmail.com') },
      { id: 'social-instagram', label: 'Instagram', section: 'Socials', icon: SiInstagram, action: () => go('https://www.instagram.com/thanas007/') },
      { id: 'social-spotify', label: 'Spotify', section: 'Socials', icon: SiSpotify, action: () => go('https://open.spotify.com/user/1ruu5bmall8721u0hsnedbbxh') },
      { id: 'social-x', label: 'X', section: 'Socials', icon: BsTwitterX, action: () => go('https://x.com/darkspacepirate') },
      { id: 'social-medium', label: 'Medium', section: 'Socials', icon: SiMedium, action: () => go('https://thanas.medium.com/') },
      { id: 'social-discord', label: 'Discord', section: 'Socials', icon: SiDiscord, action: () => go('https://discord.com/users/677174403859087378') },
      { id: 'social-huggingface', label: 'Hugging Face', section: 'Socials', icon: SiHuggingface, action: () => go('https://huggingface.co/Thanas-R') },
      // Projects — same order as the Projects page, each row uses the site favicon
      ...projects.map((p) => {
        const siteFavicon = faviconFor(p.live ?? p.github);
        return {
          id: `project-${p.id}`,
          label: p.title,
          section: 'Projects',
          icon: FolderOpen,
          favicon: siteFavicon
            ? { src: p.favicon ?? siteFavicon.src, fallback: siteFavicon.fallback }
            : p.favicon
              ? { src: p.favicon, fallback: p.favicon }
              : undefined,
          action: () => go(`/projects/${p.id}`),
        };
      }),
      // Actions
      {
        id: 'theme',
        label: isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        section: 'Actions',
        icon: isDark ? Sun : Moon,
        action: () => {
          setTheme(isDark ? 'light' : 'dark');
          close();
        },
      },
    ];
    return items;
  }, [resolvedTheme, go, close, setTheme]);

  const filtered = useMemo(() => {
    if (!query.trim()) return commands;
    const q = query.toLowerCase();
    return commands.filter(
      (c) => c.label.toLowerCase().includes(q) || c.section.toLowerCase().includes(q),
    );
  }, [query, commands]);

  // Group by section
  const sections = useMemo(() => {
    const map = new Map<string, CommandItem[]>();
    filtered.forEach((item) => {
      const arr = map.get(item.section) || [];
      arr.push(item);
      map.set(item.section, arr);
    });
    return map;
  }, [filtered]);

  // Command+K / Ctrl+K toggle
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen((current) => !current);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Listen for custom open event from Navbar / the floating command button
  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener('open-command-palette', handler);
    return () => window.removeEventListener('open-command-palette', handler);
  }, []);

  // Reset and focus every time the palette opens.
  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 50);
    return () => window.clearTimeout(timer);
  }, [open]);

  // Keyboard navigation inside palette
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        close();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) =>
          filtered.length ? (i - 1 + filtered.length) % filtered.length : 0,
        );
      }
      if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        filtered[activeIndex].action();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, close, filtered, activeIndex]);

  // Reset active index on query change
  useEffect(() => setActiveIndex(0), [query]);

  // Keep the highlight in range when the result set shrinks
  useEffect(() => {
    setActiveIndex((i) => Math.min(i, Math.max(0, filtered.length - 1)));
  }, [filtered.length]);

  // Scroll active item into view
  useEffect(() => {
    if (!listRef.current) return;
    const active = listRef.current.querySelector('[data-active="true"]');
    active?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  let flatIndex = -1;

  // Keycap metrics copied from abiram08.dev's palette: 20px tall, 4.8px
  // radius, 11px/500 text, 4.8px side padding, 9% foreground fill.
  const keycap =
    'inline-flex h-[20px] min-w-[20px] items-center justify-center rounded-[5px] bg-black/[0.06] px-[5px] text-[11px] font-medium leading-none text-foreground/70 dark:bg-white/[0.09]';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/40 pt-[15vh] backdrop-blur-[2px] dark:bg-black/60"
          onClick={close}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ duration: 0.15 }}
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            className="command-glass w-[560px] max-w-[calc(100vw-16px)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Search input — left padding + gap keep the icon and text in the
                same columns as the row icons/labels below. */}
            <div className="flex items-center gap-[12px] border-b border-border/50 pl-[20px] pr-[16px] py-[12px]">
              <Search className="h-[16px] w-[16px] shrink-0 text-muted-foreground" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search pages, projects, links…"
                aria-label="Search projects, pages, and actions"
                className="min-w-0 flex-1 border-none bg-transparent text-[14px] text-foreground outline-none placeholder:text-muted-foreground/70"
              />
              <kbd className={`${keycap} shrink-0`}>esc</kbd>
            </div>

            {/* Commands */}
            <div ref={listRef} className="palette-scroll max-h-[360px] overflow-y-auto p-[8px]">
              {filtered.length === 0 ? (
                <div className="py-[40px] text-center text-[14px] text-muted-foreground">
                  No matching actions
                </div>
              ) : (
                Array.from(sections.entries()).map(([section, items]) => (
                  <div key={section}>
                    <p className="px-[12px] pb-[4px] pt-[10px] text-[9px] font-semibold uppercase tracking-[0.16em] text-muted-foreground/70">
                      {section}
                    </p>
                    {items.map((item) => {
                      flatIndex++;
                      const idx = flatIndex;
                      const isActive = idx === activeIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          data-active={isActive}
                          aria-current={isActive ? 'true' : undefined}
                          onClick={item.action}
                          onMouseEnter={() => setActiveIndex(idx)}
                          className={cn(
                            'flex w-full items-center gap-[12px] rounded-[12px] px-[12px] py-[10px] text-left transition-colors',
                            isActive ? 'bg-muted text-foreground' : 'hover:bg-muted/50',
                          )}
                        >
                          {item.favicon ? (
                            <img
                              src={item.favicon.src}
                              alt=""
                              width={16}
                              height={16}
                              loading="lazy"
                              data-fallback="0"
                              onError={(e) => {
                                const img = e.currentTarget;
                                if (img.dataset.fallback === '0') {
                                  img.dataset.fallback = '1';
                                  img.src = item.favicon!.fallback;
                                } else {
                                  img.style.visibility = 'hidden';
                                }
                              }}
                              className="h-[16px] w-[16px] shrink-0 rounded-[3px] object-contain"
                            />
                          ) : (
                            <item.icon className="h-[16px] w-[16px] shrink-0 text-muted-foreground" />
                          )}
                          <span className="min-w-0 flex-1 translate-y-[0.5px] truncate text-[14px] leading-[20px]">
                            {item.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-border/50 px-[16px] py-[9px] text-[11px] leading-none text-muted-foreground/70">
              <span className="flex items-center gap-[4px]">
                <kbd className={keycap}>↑</kbd>
                <kbd className={keycap}>↓</kbd>
                <span className="ml-[3px]">navigate</span>
              </span>
              <span className="flex items-center gap-[4px]">
                <kbd className={keycap}>
                  <CornerDownLeft className="h-[10px] w-[10px]" strokeWidth={2} />
                </kbd>
                <span>open</span>
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CommandPalette;

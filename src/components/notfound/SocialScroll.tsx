import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { TbBrandGithubFilled, TbMailFilled } from 'react-icons/tb';
import { SiHuggingface, SiMedium } from 'react-icons/si';
import PaperCrumple from '@/components/ui/paper-crumple';
import manuscript from '@/assets/manuscript.jpg';

/* The same marks the hero uses, drawn at one weight so the sheet reads as a
   single inked page rather than a row of app buttons. */
const LinkedInIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <circle cx="4.983" cy="5.009" r="2.188" />
    <path d="M9.237 8.855v12.139h3.769v-6.003c0-1.584.298-3.118 2.262-3.118 1.937 0 1.961 1.811 1.961 3.218v5.904H21v-6.657c0-3.27-.704-5.783-4.526-5.783-1.835 0-3.065 1.007-3.568 1.96h-.051v-1.66H9.237zm-6.142 0H6.87v12.139H3.095z" />
  </svg>
);

const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20.947 8.305a6.53 6.53 0 0 0-.419-2.216 4.61 4.61 0 0 0-2.633-2.633 6.606 6.606 0 0 0-2.186-.42c-.962-.043-1.267-.055-3.709-.055s-2.755 0-3.71.055a6.606 6.606 0 0 0-2.185.42 4.607 4.607 0 0 0-2.633 2.633 6.554 6.554 0 0 0-.419 2.185c-.043.963-.056 1.268-.056 3.71s0 2.754.056 3.71c.015.748.156 1.486.419 2.187a4.61 4.61 0 0 0 2.634 2.632 6.584 6.584 0 0 0 2.185.45c.963.043 1.268.056 3.71.056s2.755 0 3.71-.056a6.59 6.59 0 0 0 2.186-.419 4.615 4.615 0 0 0 2.633-2.633c.263-.7.404-1.438.419-2.187.043-.962.056-1.267.056-3.71-.002-2.442-.002-2.752-.058-3.709zm-8.953 8.297c-2.554 0-4.623-2.069-4.623-4.623s2.069-4.623 4.623-4.623a4.623 4.623 0 0 1 0 9.246zm4.807-8.339a1.077 1.077 0 0 1-1.078-1.078 1.077 1.077 0 1 1 2.155 0c0 .596-.482 1.078-1.077 1.078z" />
    <circle cx="11.994" cy="11.979" r="3.003" />
  </svg>
);

const SpotifyIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12.01 2.019c-5.495 0-9.991 4.496-9.991 9.991 0 5.494 4.496 9.99 9.991 9.99 5.494 0 9.99-4.496 9.99-9.99 0-5.495-4.446-9.991-9.99-9.991zm4.595 14.436c-.199.299-.549.4-.85.201-2.349-1.45-5.296-1.75-8.793-.951-.348.102-.648-.148-.748-.449-.101-.35.149-.648.45-.749 3.795-.85 7.093-.499 9.69 1.1.35.149.4.548.251.848zm1.2-2.747c-.251.349-.7.499-1.051.249-2.697-1.646-6.792-2.148-9.939-1.148-.398.101-.85-.1-.949-.498-.101-.402.1-.852.499-.952 3.646-1.098 8.143-.548 11.239 1.351.3.149.45.648.201.998zm.099-2.799c-3.197-1.897-8.542-2.097-11.59-1.146a.938.938 0 0 1-1.148-.6.937.937 0 0 1 .599-1.151c3.547-1.049 9.392-.85 13.089 1.351.449.249.599.849.349 1.298-.25.35-.849.498-1.299.248z" />
  </svg>
);

const DiscordIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M14.82 4.26a10.14 10.14 0 0 0-.53 1.1 14.66 14.66 0 0 0-4.58 0 10.14 10.14 0 0 0-.53-1.1 16 16 0 0 0-4.13 1.3 17.33 17.33 0 0 0-3 11.59 16.6 16.6 0 0 0 5.07 2.59A12.89 12.89 0 0 0 8.23 18a9.65 9.65 0 0 1-1.71-.83 3.39 3.39 0 0 0 .42-.33 11.66 11.66 0 0 0 10.12 0q.21.18.42.33a10.84 10.84 0 0 1-1.71.84 12.41 12.41 0 0 0 1.08 1.78 16.44 16.44 0 0 0 5.06-2.59 17.22 17.22 0 0 0-3-11.59 16.09 16.09 0 0 0-4.09-1.35zM8.68 14.81a1.94 1.94 0 0 1-1.8-2 1.93 1.93 0 0 1 1.8-2 1.93 1.93 0 0 1 1.8 2 1.93 1.93 0 0 1-1.8 2zm6.64 0a1.94 1.94 0 0 1-1.8-2 1.93 1.93 0 0 1 1.8-2 1.92 1.92 0 0 1 1.8 2 1.92 1.92 0 0 1-1.8 2z" />
  </svg>
);

const SOCIALS = [
  { label: 'GitHub', href: 'https://github.com/Thanas-R', Icon: TbBrandGithubFilled },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/thanasr/', Icon: LinkedInIcon },
  { label: 'Email', href: 'mailto:thanas5.rd@gmail.com', Icon: TbMailFilled },
  { label: 'Instagram', href: 'https://www.instagram.com/thanas007/', Icon: InstagramIcon },
  { label: 'Spotify', href: 'https://open.spotify.com/user/1ruu5bmall8721u0hsnedbbxh', Icon: SpotifyIcon },
  { label: 'Discord', href: 'https://discord.com/users/677174403859087378', Icon: DiscordIcon },
  { label: 'Medium', href: 'https://thanas.medium.com/', Icon: SiMedium },
  { label: 'Hugging Face', href: 'https://huggingface.co/Thanas-R', Icon: SiHuggingface },
];

const CREDITS = [
  { label: 'aiforui', href: 'https://aiforui.dev/not-found' },
  { label: 'kedar', href: 'https://kedar-port.vercel.app/' },
];

const CLOSE_MS = 520;

type SocialScrollProps = {
  onClose: () => void;
  origin?: { x: number; y: number } | null;
};

const SocialScroll = ({ onClose, origin }: SocialScrollProps) => {
  const [revealed, setRevealed] = useState(false);
  const [unfolded, setUnfolded] = useState(false);
  const [paperReady, setPaperReady] = useState(false);
  const [closing, setClosing] = useState(false);

  /* The sheet is born in the drawers and returns to them. */
  const dx = origin ? origin.x - window.innerWidth / 2 : 0;
  const dy = origin ? origin.y - window.innerHeight / 2 : 0;

  /* Stay a wad until the WebGL sheet has actually painted, then open on the
     way up. A slow or broken renderer still unfolds via the safety timer. */
  useEffect(() => {
    const safety = window.setTimeout(() => setPaperReady(true), 600);
    return () => window.clearTimeout(safety);
  }, []);

  useEffect(() => {
    if (!paperReady) return;
    const unfoldTimer = window.setTimeout(() => setUnfolded(true), 60);
    const revealTimer = window.setTimeout(() => setRevealed(true), 270);
    return () => {
      window.clearTimeout(unfoldTimer);
      window.clearTimeout(revealTimer);
    };
  }, [paperReady]);

  const requestClose = () => {
    if (closing) return;
    setClosing(true);
    setRevealed(false);
    window.setTimeout(onClose, CLOSE_MS);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') requestClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [closing]);

  return (
    <div
      className="nf-social-layer"
      data-closing={closing}
      onClick={requestClose}
      role="presentation"
    >
      <div className="nf-scroll-wrap">
        <motion.div
          className="nf-paper-shell"
          initial={{ x: dx, y: dy, scale: 0.26, opacity: 1, rotate: -12 }}
          animate={
            closing
              ? {
                  x: [0, dx * 0.55, dx],
                  y: [0, dy * 0.55 - 40, dy],
                  scale: [1, 0.4, 0.16],
                  opacity: [1, 1, 0],
                  rotate: [0, -6, -12],
                }
              : !paperReady
                ? { x: dx, y: dy, scale: 0.26, opacity: 1, rotate: -12 }
                : {
                    x: [dx, dx * 0.7, 0],
                    y: [dy, dy * 0.32 - 56, 0],
                    scale: [0.26, 0.42, 1],
                    opacity: [1, 1, 1],
                    rotate: [-12, -5, 0],
                  }
          }
          transition={
            closing
              ? { duration: 0.36, times: [0, 0.5, 1], ease: [0.4, 0, 0.7, 0] }
              : { duration: 0.44, times: [0, 0.4, 1], ease: [0.22, 1, 0.36, 1] }
          }
          onClick={event => event.stopPropagation()}
        >
          <div className="nf-paper-paper">
            <PaperCrumple
              src={manuscript}
              alt=""
              width={360}
              height={407}
              sceneHeight={520}
              imageFit="contain"
              disabled
              passive
              initialCrumple={1}
              crumpleTarget={closing || !unfolded ? 1 : 0}
              releaseDuration={0.5}
              crumpleDuration={0.4}
              foldCount={9}
              foldSharpness={0.72}
              wrinkleDepth={0.92}
              paperColor="#e7d8b4"
              paperTexture={0.05}
              lightIntensity={1.22}
              lightAngle={-30}
              shadow
              shadowOpacity={0.16}
              rotation={-0.4}
              seed={12}
              detail={72}
              onReady={() => setPaperReady(true)}
              className="nf-paper-canvas"
            />
          </div>

          <div className="nf-paper-content" data-visible={revealed && !closing}>
            <motion.div
              className="nf-paper-grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: revealed && !closing ? 1 : 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              {SOCIALS.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel={href.startsWith('http') ? 'noreferrer' : undefined}
                  className="nf-social-link"
                  aria-label={label}
                >
                  <Icon aria-hidden="true" />
                </a>
              ))}
            </motion.div>

            <motion.div
              className="nf-paper-credits"
              initial={{ opacity: 0 }}
              animate={{ opacity: revealed && !closing ? 1 : 0 }}
              transition={{
                duration: 0.2,
                delay: revealed && !closing ? 0.1 : 0,
              }}
            >
              <span className="nf-credits-label">Inspired by</span>
              <span className="nf-credits-names">
                {CREDITS.map(({ label, href }, index) => (
                  <span key={label} className="nf-credits-item">
                    {index > 0 && (
                      <span className="nf-credits-sep" aria-hidden="true">
                        ·
                      </span>
                    )}
                    <a href={href} target="_blank" rel="noreferrer">
                      {label}
                    </a>
                  </span>
                ))}
              </span>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default SocialScroll;

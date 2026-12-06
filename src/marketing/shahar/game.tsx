"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

// The game layer: XP, levels, achievements and a quest log over the page.
// Achievements unlock from three sources, all declarative in the markup:
//   data-ach="id"       on a link or button, unlocks on click
//   data-ach-view="id"  on a section, unlocks when it scrolls into view
//   unlock("id")        from code (the start, the secret code)
// Progress is kept in localStorage so a visitor who opens a game in a new tab
// and comes back keeps their XP.

export type Ach = { id: string; title: string; xp: number; icon: string; secret?: boolean };

export const ACHS: Ach[] = [
  { id: "start", title: "נכנסת למשחק", xp: 10, icon: "🎮" },
  { id: "face", title: "פגשת את הדמות", xp: 10, icon: "👋" },
  { id: "view-games", title: "גילית את שלב המשחקים", xp: 10, icon: "🗺️" },
  { id: "view-more", title: "גילית מה מעבר למשחקים", xp: 10, icon: "🗺️" },
  { id: "view-path", title: "גילית איפה בר בנה את זה", xp: 10, icon: "🗺️" },
  { id: "view-answers", title: "הגעת לבוס האחרון", xp: 10, icon: "🏁" },
  { id: "play-tachroz", title: "שיחקת בתחרוז", xp: 20, icon: "🎤" },
  { id: "play-playmark", title: "פתחת את Playmark", xp: 20, icon: "🛠️" },
  { id: "play-duck", title: "שיחקת ב-Duck or no duck", xp: 20, icon: "🦆" },
  { id: "play-monkey", title: "שיחקת ב-Monkey Bananas", xp: 20, icon: "🍌" },
  { id: "play-odsevev", title: "שיחקת בעד סבב", xp: 20, icon: "🗳️" },
  { id: "play-biome", title: "ניגנת ב-Biome Synth", xp: 20, icon: "🎹" },
  { id: "play-bloom", title: "קטפת פרח ב-Bloom Garden", xp: 20, icon: "🌸" },
  { id: "cv", title: "הורדת את דף הדמות", xp: 30, icon: "📜" },
  { id: "talk", title: "פתחת ערוץ עם בר", xp: 40, icon: "💬" },
  { id: "konami", title: "קוד סודי", xp: 50, icon: "🕹️", secret: true },
];

const MAIN = ACHS.filter((a) => !a.secret);
const MAX_XP = MAIN.reduce((s, a) => s + a.xp, 0);

export const LEVELS = [
  { at: 0, title: "מתלמד" },
  { at: 40, title: "ג'וניור" },
  { at: 100, title: "מפתח" },
  { at: 170, title: "סניור" },
  { at: 240, title: "בילדר" },
];

const KEY = "bar-for-shahar:ach:v1";
const KONAMI = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];

type Toast = { key: number; ach: Ach; levelUp?: string };

type GameCtx = {
  got: Set<string>;
  xp: number;
  level: number;
  unlock: (id: string) => void;
  done: boolean;
};

const Ctx = createContext<GameCtx | null>(null);

export function useGame() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useGame outside GameProvider");
  return c;
}

const levelOf = (xp: number) =>
  LEVELS.reduce((lv, l, i) => (xp >= l.at ? i : lv), 0);

export function GameProvider({ children }: { children: ReactNode }) {
  const [got, setGot] = useState<Set<string>>(() => new Set());
  const [toasts, setToasts] = useState<Toast[]>([]);
  const gotRef = useRef(got);
  const seq = useRef(0);

  const xpOf = (s: Set<string>) =>
    ACHS.reduce((sum, a) => sum + (s.has(a.id) ? a.xp : 0), 0);

  const unlock = useCallback((id: string) => {
    const ach = ACHS.find((a) => a.id === id);
    if (!ach || gotRef.current.has(id)) return;
    const before = levelOf(xpOf(gotRef.current));
    const next = new Set(gotRef.current).add(id);
    gotRef.current = next;
    setGot(next);
    try {
      localStorage.setItem(KEY, JSON.stringify([...next]));
    } catch {
      /* private mode, progress just isn't kept */
    }
    const after = levelOf(xpOf(next));
    const key = ++seq.current;
    setToasts((t) => [
      ...t.slice(-2),
      { key, ach, levelUp: after > before ? LEVELS[after].title : undefined },
    ]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.key !== key)), 3600);
  }, []);

  // restore, then the start achievement
  // (restored in a timer, after hydration, so server and client markup match)
  useEffect(() => {
    const r = window.setTimeout(() => {
      try {
        const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]") as string[];
        const s = new Set(saved.filter((id) => ACHS.some((a) => a.id === id)));
        gotRef.current = s;
        setGot(s);
      } catch {
        /* ignore */
      }
    }, 0);
    const t = window.setTimeout(() => unlock("start"), 700);
    return () => {
      window.clearTimeout(r);
      window.clearTimeout(t);
    };
  }, [unlock]);

  // clicks on [data-ach]
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>("[data-ach]");
      if (el?.dataset.ach) unlock(el.dataset.ach);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [unlock]);

  // sections scrolled into view
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            const id = (en.target as HTMLElement).dataset.achView;
            if (id) unlock(id);
            io.unobserve(en.target);
          }
        }),
      { threshold: 0.35 },
    );
    document
      .querySelectorAll<HTMLElement>("[data-ach-view]")
      .forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [unlock]);

  // the secret code
  useEffect(() => {
    let i = 0;
    const onKey = (e: KeyboardEvent) => {
      const want = KONAMI[i];
      i = e.key === want || e.key.toLowerCase() === want ? i + 1 : e.key === KONAMI[0] ? 1 : 0;
      if (i === KONAMI.length) {
        unlock("konami");
        i = 0;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [unlock]);

  const xp = xpOf(got);
  const value = useMemo<GameCtx>(
    () => ({
      got,
      xp,
      level: levelOf(xp),
      unlock,
      done: MAIN.every((a) => got.has(a.id)),
    }),
    [got, xp, unlock],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <div className="shahar-toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div className="shahar-toast" key={t.key}>
            <span className="shahar-toast-icon" aria-hidden="true">
              {t.ach.icon}
            </span>
            <span>
              <small>{t.ach.secret ? "הישג סודי!" : "הישג נפתח"}</small>
              <strong>{t.ach.title}</strong>
              {t.levelUp && <em>עלית רמה: {t.levelUp}</em>}
            </span>
            <b className="shahar-toast-xp">+{t.ach.xp} XP</b>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

// The HUD: level badge, XP bar, and the quest-log toggle.
export function Hud() {
  const { got, xp, level } = useGame();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const cur = LEVELS[level];
  const nxt = LEVELS[level + 1];
  const pct = nxt
    ? Math.round(((xp - cur.at) / (nxt.at - cur.at)) * 100)
    : 100;
  const found = MAIN.filter((a) => got.has(a.id)).length;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: MouseEvent) => {
      if (!panelRef.current?.parentElement?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open]);

  return (
    <div className="shahar-hud">
      <span className="shahar-lv" aria-hidden="true">
        LV {level + 1}
      </span>
      <div className="shahar-xp">
        <span className="shahar-xp-title">{cur.title}</span>
        <div
          className="shahar-xp-bar"
          role="progressbar"
          aria-label={`רמה ${level + 1}, ${cur.title}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          aria-valuetext={`${xp} XP${nxt ? `, ${nxt.at - xp} עד ${nxt.title}` : ", רמה מקסימלית"}`}
        >
          <i style={{ width: `${pct}%` }} />
        </div>
        <span className="shahar-xp-num" dir="ltr">
          {xp > MAX_XP ? `${xp} XP ★` : `${xp}/${MAX_XP} XP`}
        </span>
      </div>
      <button
        type="button"
        className="shahar-quest-btn"
        aria-expanded={open}
        aria-controls="quest-log"
        onClick={() => setOpen((o) => !o)}
      >
        משימות {found}/{MAIN.length}
      </button>
      {open && (
        <div className="shahar-quest-log" id="quest-log" ref={panelRef}>
          <p className="shahar-quest-h">יומן משימות</p>
          <ul>
            {ACHS.map((a) => {
              const has = got.has(a.id);
              const hidden = a.secret && !has;
              return (
                <li key={a.id} className={has ? "is-got" : undefined}>
                  <span aria-hidden="true">{hidden ? "❔" : has ? a.icon : "🔒"}</span>
                  <span>{hidden ? "??? (רמז: קוד של קונמי)" : a.title}</span>
                  <b dir="ltr">+{a.xp}</b>
                  <span className="shahar-sr">{has ? "הושג" : "נעול"}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

// A card button that shows its reward, then a check once collected.
export function XpTag({ id }: { id: string }) {
  const { got } = useGame();
  const a = ACHS.find((x) => x.id === id);
  if (!a) return null;
  return got.has(id) ? (
    <span className="shahar-xptag is-got">✓ נאסף</span>
  ) : (
    <span className="shahar-xptag" dir="ltr">
      +{a.xp} XP
    </span>
  );
}

// Shown at the final section once every main achievement is found.
export function LevelComplete() {
  const { done, xp } = useGame();
  if (!done) return null;
  return (
    <div className="shahar-complete" role="status">
      <span aria-hidden="true">🏆</span>
      <div>
        <strong>השלב הושלם, {xp} XP</strong>
        <p>מצאת הכל. נשאר רק להעביר את בר לשלב הבא.</p>
      </div>
    </div>
  );
}

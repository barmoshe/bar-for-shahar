"use client";

import Image from "next/image";
import { useReveal } from "@/src/lib/reveal";
import { buildMailtoHref, buildWhatsAppHref } from "@/src/lib/contact";
import { GameProvider, Hud, LevelComplete, XpTag } from "./game";

// bar-for-shahar: a one-page pitch for Shahar Bar, built in the layout language
// of SBS Games (sbsgames.dev, where shahar.bar points): soft blue gradient hero
// with round portraits, dark-image "course" cards with a green full-width
// button, emoji service cards, white team cards, a light footer. Copy stays
// honest to bar_builds/jobs/cv.md.
//
// Keep `CV` a plain string literal so cv-forge's rewiring regex still matches it.
const CV = "/Bar_Moshe_CV_Shahar.pdf";
const CV_HREF = (process.env.NEXT_PUBLIC_BASE_PATH ?? "") + CV;
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const LINKEDIN = "https://www.linkedin.com/in/barmoshe";
const GITHUB = "https://github.com/barmoshe";
const TEMPORAL =
  "https://temporal.io/code-exchange/cross-language-data-processing-service-with-temporal";

type Game = {
  id: string;
  title: string;
  body: string;
  stack: string;
  status: string;
  href: string;
  cta: string;
  tall?: boolean;
};

const GAMES: Game[] = [
  {
    id: "tachroz",
    title: "תחרוז",
    body: "מאמן פריסטייל בעברית. ביט מתנגן, מילים מתחרזות נוחתות על הביט ואתה משלים את השורה. כולל קישור שמאתגר חבר על אותו סיבוב.",
    stack: "Web Audio · Capacitor",
    status: "באוויר, ווב ואפליקציה",
    href: "https://tachroz.bar-builds.com",
    cta: "לשחק",
    tall: true,
  },
  {
    id: "playmark",
    title: "Playmark",
    body: "מסמנים מה רואים תוך כדי משחק, ו-Claude Code או Codex מקבלים את הפריים, הלוג והקוד ומתקנים. עובד עם Godot, Unity, Cocos Creator ו-three.js.",
    stack: "קוד פתוח · תוסף ל-Claude Code",
    status: "גרסה 0.5.0",
    href: "https://playmark.bar-builds.com",
    cta: "לאתר",
  },
  {
    id: "duck",
    title: "Duck or no duck ?!",
    body: "משחק הישרדות מלמעלה: אוכלים, גדלים ומתפתחים ברשת מזון של פירות, בשר ודגים.",
    stack: "Godot 4",
    status: "באוויר, בדפדפן",
    href: "https://barmoshe.github.io/duck-or-no-duck/",
    cta: "לשחק",
  },
  {
    id: "monkey",
    title: "Monkey Bananas",
    body: "קליקר שבונה ציוויליזציה של בננות. עבר מ-Phaser ל-Godot, רץ בדפדפן ובטלפון, עם 55 בדיקות.",
    stack: "Godot 4",
    status: "באוויר, בדפדפן",
    href: "https://monkey-bananas.vercel.app",
    cta: "לשחק",
    tall: true,
  },
  {
    id: "odsevev",
    title: "עד סבב",
    body: "משחק idle סאטירי על עונת בחירות, עם מד חשד ושמירת התקדמות. שוחרר בקבוצה באוקטובר.",
    stack: "ווב, מובייל קודם",
    status: "באוויר, בדפדפן",
    href: "https://od-sevev.bar-builds.com",
    cta: "לשחק",
    tall: true,
  },
  {
    id: "biome",
    title: "Biome Synth",
    body: "עולם שמנגנים בו: כל ביום הוא כלי, ו-DJ של AI מלחין איתך או בשבילך.",
    stack: "Tone.js · Three.js",
    status: "באוויר, בדפדפן",
    href: "https://biome-synth.lovable.app/",
    cta: "לנגן",
  },
  {
    id: "bloom",
    title: "Bloom Garden",
    body: "צובטים באוויר מול המצלמה כדי לקטוף פרחים. זיהוי הידיים רץ על המכשיר, הווידאו לא יוצא מהדפדפן.",
    stack: "MediaPipe",
    status: "באוויר, בדפדפן",
    href: "https://bloom-garden-five.vercel.app",
    cta: "לשחק",
  },
];

const PATH = [
  {
    initials: "J",
    name: "ג'ומסי",
    role: "מפתח תוכנה",
    body: "המפתח הראשי בסטארטאפ בשלבים מוקדמים, צוות של חמישה. Full-stack ו-DevOps, ותשלומי Stripe שחיברתי מקצה לקצה, מהתכנון ועד פרודקשן.",
  },
  {
    initials: "AI",
    name: "עצמאי",
    role: "בילדר AI",
    body: "MVP-ים ללקוחות מבריף ועד דיפלוי: אפליקציות ווב, דפי נחיתה ופייפליין שמרנדר וידאו בפרודקשן.",
  },
  {
    initials: "B.Sc",
    name: "אפקה",
    role: "מדעי המחשב",
    body: "מאסמבלי ועד .NET, מערכות הפעלה, מבני נתונים ואלגוריתמים. ובנוסף סדנת DevOps בוויקס: EKS, Kubernetes ו-Terraform.",
  },
];

function WhatsIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3 .78.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.25-.12-1.46-.72-1.69-.8-.22-.08-.39-.12-.55.12-.16.25-.63.8-.78.96-.14.17-.29.19-.53.06a6.7 6.7 0 0 1-3.3-2.88c-.25-.43.25-.4.71-1.33.08-.16.04-.3-.02-.42-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47a.9.9 0 0 0-.65.3 2.75 2.75 0 0 0-.86 2.04 4.8 4.8 0 0 0 1 2.53 10.9 10.9 0 0 0 4.2 3.7c1.56.68 2.17.73 2.95.62.48-.07 1.46-.6 1.67-1.18.2-.58.2-1.07.14-1.18-.06-.1-.22-.16-.47-.29Z"
      />
    </svg>
  );
}

export function ShaharApp() {
  return (
    <div className="shahar-root">
      <GameProvider>
        <Page />
      </GameProvider>
    </div>
  );
}

function Page() {
  useReveal();

  const waHref = buildWhatsAppHref("היי בר, ראיתי את העמוד שבנית בשבילי. ");
  const mailHref = buildMailtoHref("בר משה, בשביל שחר");

  return (
    <div>
      <a className="shahar-skip" href="#main">
        דילוג לתוכן
      </a>

      <header className="shahar-header">
        <nav className="shahar-wrap shahar-nav" aria-label="ראשי">
          <a className="shahar-wordmark" href="#main">
            <span className="shahar-logo" aria-hidden="true">
              BM
            </span>
            <span>
              bar for <b>Shahar</b>
            </span>
          </a>
          <Hud />
          <a className="shahar-pill" href={LINKEDIN} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
        </nav>
      </header>

      <main id="main">
        {/* --- hero: gradient, eyebrow, heavy headline, green + outline CTAs, round portraits --- */}
        <section className="shahar-hero">
          <div className="shahar-wrap shahar-hero-grid">
            <div className="shahar-hero-copy" data-reveal>
              <p className="shahar-eyebrow">נבנה בשביל שחר בר</p>
              <h1>בילדר AI שבונה משחקים, כלים ומוצרים עד הסוף</h1>
              <p className="shahar-lead">
                שחר, אני בר מקבוצת Game Dev - AI, זה ששיתף את Playmark. ראיתי את הפוסט, ומעבר לקובץ למייל, הנה עמוד בשפה של SBS Games
                עם מה שבניתי, חי ולחיץ. ביום Full-stack ו-DevOps בסטארטאפ, בערב
                משחקים ב-Godot וכלים שנותנים לסוכן AI לתקן משחק תוך כדי משחק.
              </p>
              <div className="shahar-cta-row">
                <a className="shahar-btn" href={waHref} data-ach="talk" target="_blank" rel="noopener noreferrer">
                  <WhatsIcon />
                  לדבר איתי
                </a>
                <a className="shahar-btn-ghost" href={CV_HREF} data-ach="cv" target="_blank" rel="noopener noreferrer">
                  קורות חיים
                </a>
              </div>
            </div>

            <div className="shahar-faces" data-reveal>
              <figure className="shahar-face shahar-face-main">
                <button type="button" className="shahar-face-btn" data-ach="face" aria-label="להכיר את בר">
                  <Image
                    src={`${BASE}/img/bar.webp`}
                    alt="בר משה"
                    width={220}
                    height={220}
                    priority
                  />
                  <span className="shahar-face-hint" aria-hidden="true">לחץ עליי</span>
                </button>
                <figcaption>
                  <strong>בר משה</strong>
                  <span>בילדר AI ומפתח Full-stack</span>
                </figcaption>
              </figure>
              <figure className="shahar-face">
                <Image
                  src={`${BASE}/work/tachroz.jpg`}
                  alt=""
                  width={160}
                  height={160}
                />
                <figcaption>
                  <strong>תחרוז</strong>
                  <span>משחק ריתם בעברית</span>
                  <a href="https://tachroz.bar-builds.com" data-ach="play-tachroz" target="_blank" rel="noopener noreferrer">לשחק ←</a>
                </figcaption>
              </figure>
              <figure className="shahar-face">
                <Image
                  src={`${BASE}/work/playmark.jpg`}
                  alt=""
                  width={160}
                  height={160}
                />
                <figcaption>
                  <strong>Playmark</strong>
                  <span>AI שמתקן משחקים</span>
                  <a href="https://playmark.bar-builds.com" data-ach="play-playmark" target="_blank" rel="noopener noreferrer">לאתר ←</a>
                </figcaption>
              </figure>
            </div>
          </div>
          <a className="shahar-down" href="#games" aria-label="למשחקים">
            ↓
          </a>
        </section>

        {/* --- games, in the shape of the SBS course cards --- */}
        <section className="shahar-section shahar-muted" id="games" aria-labelledby="games-h" data-ach-view="view-games">
          <div className="shahar-wrap">
            <div className="shahar-head" data-reveal>
              <p className="shahar-stage">שלב 1 מתוך 4</p>
              <h2 id="games-h">המשחקים והכלים</h2>
              <p>כולם באוויר. כל משחק שתפתח שווה XP, והם נפתחים בלשונית חדשה כדי שלא תאבד את ההתקדמות.</p>
            </div>
            <div className="shahar-courses">
              {GAMES.map((g) => (
                <article className="shahar-course" key={g.id} data-reveal>
                  <div className={`shahar-course-img${g.tall ? " is-tall" : ""}`}>
                    <Image
                      src={`${BASE}/work/${g.id}.jpg`}
                      alt={`צילום מסך של ${g.title}`}
                      width={600}
                      height={375}
                    />
                    <h3><bdi>{g.title}</bdi></h3>
                  </div>
                  <div className="shahar-course-body">
                    <p>{g.body}</p>
                    <p className="shahar-with" dir="auto">{g.stack}</p>
                    <p className="shahar-price">{g.status}</p>
                    <a
                      className="shahar-btn shahar-btn-block"
                      href={g.href}
                      data-ach={`play-${g.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {g.cta}
                      <XpTag id={`play-${g.id}`} />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* --- beyond games, in the shape of "Our Services" --- */}
        <section className="shahar-section" id="more" aria-labelledby="more-h" data-ach-view="view-more">
          <div className="shahar-wrap">
            <div className="shahar-head" data-reveal>
              <p className="shahar-stage">שלב 2 מתוך 4</p>
              <h2 id="more-h">מעבר למשחקים</h2>
              <p>מה שאני מביא לצוות, שחר, מעבר לג&apos;אמים של הערב.</p>
            </div>
            <div className="shahar-services">
              <article className="shahar-service" data-reveal>
                <span className="shahar-emoji" aria-hidden="true">
                  🤖
                </span>
                <h3>סוכנים וכלי AI</h3>
                <p>
                  שרתי MCP, תוספים ל-Claude Code ול-Codex, וסוכנים שרצים כתהליכים
                  עמידים. פרויקט Temporal שלי, worker-ים ב-Go, Python ו-TypeScript
                  בתהליך אחד, נבחר ל-Code Exchange של Temporal.
                </p>
                <a className="shahar-btn-ghost" href={TEMPORAL} target="_blank" rel="noopener noreferrer">
                  ב-Code Exchange
                </a>
              </article>
              <article className="shahar-service" data-reveal>
                <span className="shahar-emoji" aria-hidden="true">
                  🛠️
                </span>
                <h3>Full-stack ו-DevOps</h3>
                <p>
                  React, Next.js ו-Node בצד אחד, AWS, Docker, Kubernetes ו-Terraform
                  בצד השני. אני מחזיק מוצר בפרודקשן, לא רק דמו.
                </p>
                <a className="shahar-btn-ghost" href={GITHUB} target="_blank" rel="noopener noreferrer">
                  GitHub
                </a>
              </article>
            </div>
          </div>
        </section>

        {/* --- the path, in the shape of "Meet Your SBS Games Team" --- */}
        <section className="shahar-section shahar-muted" id="path" aria-labelledby="path-h" data-ach-view="view-path">
          <div className="shahar-wrap">
            <div className="shahar-head" data-reveal>
              <p className="shahar-stage">שלב 3 מתוך 4</p>
              <h2 id="path-h">
                איפה <span>בר</span> בנה את זה
              </h2>
              <p>שלוש תחנות, כולן עם קוד שעלה לאוויר.</p>
            </div>
            <div className="shahar-team">
              {PATH.map((p) => (
                <article className="shahar-member" key={p.name} data-reveal>
                  <span className="shahar-avatar" aria-hidden="true">
                    {p.initials}
                  </span>
                  <h3>{p.name}</h3>
                  <p className="shahar-role">{p.role}</p>
                  <p>{p.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* --- close: the answers his post asks for --- */}
        <section className="shahar-section" id="answers" aria-labelledby="answers-h" data-ach-view="view-answers">
          <div className="shahar-wrap shahar-answers" data-reveal>
            <p className="shahar-stage">שלב 4 מתוך 4 · הבוס</p>
            <h2 id="answers-h">שחר, התשובות לשאלות מהפוסט</h2>
            <LevelComplete />
            <ol>
              <li>
                <span className="shahar-q">אפשר להעביר?</span>
                כן, מאשר להעביר אותי למקומות שאתה חושב שזה יעיל.
              </li>
              <li>
                <span className="shahar-q">אילו תפקידים?</span>
                בילדר AI, Full-stack, ופיתוח משחקים וכלים עם AI.
              </li>
              <li>
                <span className="shahar-q">לדלג על מקום מסוים?</span>
                לא, אין מקום שצריך לדלג עליו.
              </li>
              <li>
                <span className="shahar-q">עוד משהו?</span>
                אם זה מעניין את הקבוצה, אשמח להראות שם את Playmark.
              </li>
            </ol>
            <div className="shahar-cta-row">
              <a className="shahar-btn" href={waHref} data-ach="talk" target="_blank" rel="noopener noreferrer">
                <WhatsIcon />
                וואטסאפ
              </a>
              <a className="shahar-btn-ghost" href={mailHref} data-ach="talk">
                מייל
              </a>
              <a className="shahar-btn-ghost" href={CV_HREF} data-ach="cv" target="_blank" rel="noopener noreferrer">
                קורות חיים (PDF)
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="shahar-foot">
        <div className="shahar-wrap shahar-foot-grid">
          <div>
            <p className="shahar-foot-name">בר משה</p>
            <p>בילדר AI ומפתח Full-stack. בונה משחקים, כלים ומוצרים עם AI.</p>
            <a className="shahar-btn" href={waHref} data-ach="talk" target="_blank" rel="noopener noreferrer">
              <WhatsIcon />
              וואטסאפ
            </a>
          </div>
          <div>
            <p className="shahar-foot-h">בעמוד</p>
            <a href="#games">משחקים</a>
            <a href="#more">מעבר למשחקים</a>
            <a href="#answers">התשובות</a>
          </div>
          <div>
            <p className="shahar-foot-h">קישורים</p>
            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href={GITHUB} target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href={CV_HREF} data-ach="cv" target="_blank" rel="noopener noreferrer">קורות חיים</a>
          </div>
        </div>
        <p className="shahar-wrap shahar-legal">
          נבנה על ידי בר משה בשביל שחר בר. לא קשור ל-SBS Games ולא מטעמם.
        </p>
      </footer>
    </div>
  );
}

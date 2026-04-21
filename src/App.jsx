import { useState, useEffect, useRef, useCallback } from "react";
import { Menu, X, ChevronDown, ArrowUp, Play, ExternalLink, CirclePlay, Camera, MessageCircle, Mail, User, Send } from "lucide-react";

/* ─── Google Fonts ─── */
const fontLink = document.createElement("link");
fontLink.rel = "stylesheet";
fontLink.href = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Noto+Sans+JP:wght@300;400;500;700&family=Noto+Serif+JP:wght@400;500;600;700&family=Oswald:wght@400;500;600;700&display=swap";
document.head.appendChild(fontLink);

/* ─── Global Styles ─── */
const globalStyle = document.createElement("style");
globalStyle.textContent = `
  *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  body { overflow-x: hidden; }

  @keyframes marqueeLeft {
    0% { transform: translateX(0); }
    100% { transform: translateX(-50%); }
  }
  @keyframes marqueeRight {
    0% { transform: translateX(-50%); }
    100% { transform: translateX(0); }
  }
  @keyframes bounce {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(8px); }
  }
  @keyframes fadeInUp {
    from { opacity: 0; transform: translateY(40px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes heroTextIn {
    from { opacity: 0; transform: translateY(30px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .fade-in-up {
    opacity: 0;
    transform: translateY(40px);
    transition: opacity 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94), transform 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  }
  .fade-in-up.visible {
    opacity: 1;
    transform: translateY(0);
  }

  .hero-text-1 { animation: heroTextIn 1s ease 0.3s both; }
  .hero-text-2 { animation: heroTextIn 1s ease 0.6s both; }
  .hero-text-3 { animation: heroTextIn 1s ease 0.9s both; }
  .hero-text-4 { animation: heroTextIn 1s ease 1.2s both; }

  ::selection {
    background: #C8A84E;
    color: #0A1628;
  }

  input::placeholder, textarea::placeholder {
    color: rgba(255,255,255,0.4) !important;
  }

  .card-hover {
    transition: transform 0.4s ease, box-shadow 0.4s ease, background 0.3s ease;
  }
  .card-hover:hover {
    transform: translateY(-4px);
    box-shadow: 0 20px 40px rgba(0,0,0,0.3);
  }

  .activity-card .overlay {
    opacity: 0;
    transition: opacity 0.4s ease;
  }
  .activity-card:hover .overlay {
    opacity: 1;
  }
  .activity-card:hover .thumb-img {
    transform: scale(1.05);
  }

  .article-card:hover .article-thumb {
    transform: scale(1.05);
  }

  .timeline-track::-webkit-scrollbar {
    height: 4px;
  }
  .timeline-track::-webkit-scrollbar-thumb {
    background: #C8A84E;
    border-radius: 2px;
  }
  .timeline-track::-webkit-scrollbar-track {
    background: rgba(0,0,0,0.1);
  }
`;
document.head.appendChild(globalStyle);

/* ─── Intersection Observer Hook ─── */
function useScrollFadeIn() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { el.classList.add("visible"); obs.unobserve(el); } },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return ref;
}

function FadeIn({ children, delay = 0, className = "", style }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.transitionDelay = `${delay}s`;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { el.classList.add("visible"); obs.unobserve(el); } },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [delay]);
  return <div ref={ref} className={`fade-in-up ${className}`} style={style}>{children}</div>;
}

/* ─── Color & Font constants ─── */
const C = {
  navy: "#0A1628",
  offWhite: "#F7F5F0",
  gold: "#C8A84E",
  terra: "#C2703E",
  white: "#FFFFFF",
  lightGray: "#B8B8B8",
  charcoal: "#1A1A1A",
  midGray: "#555555",
  footerBg: "#050D1A",
};
const F = {
  serif: "'Noto Serif JP', serif",
  sans: "'Noto Sans JP', sans-serif",
  display: "'Cormorant Garamond', serif",
  marquee: "'Oswald', sans-serif",
};

/* ─── Marquee Component ─── */
function Marquee({ text, bgColor = "transparent", textColor = C.navy, fontSize = "24px", direction = "left", opacity = 1 }) {
  const anim = direction === "left" ? "marqueeLeft" : "marqueeRight";
  const repeated = `${text} `.repeat(12);
  return (
    <div style={{ background: bgColor, overflow: "hidden", padding: "16px 0", userSelect: "none" }}>
      <div style={{
        display: "flex", width: "max-content",
        animation: `${anim} 30s linear infinite`,
      }}>
        <span style={{
          fontFamily: F.marquee, fontWeight: 700, fontSize, textTransform: "uppercase",
          color: textColor, opacity, whiteSpace: "nowrap", letterSpacing: "0.05em",
        }}>
          {repeated}
        </span>
      </div>
    </div>
  );
}

/* ─── NAV ─── */
const NAV_ITEMS = [
  { label: "About", href: "#about" },
  { label: "Achievements", href: "#achievements" },
  { label: "Story", href: "#story" },
  { label: "Vision", href: "#vision" },
  { label: "Activities", href: "#activities" },
  { label: "Articles", href: "#articles" },
  { label: "Contact", href: "#contact" },
];

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNav = (href) => {
    setMenuOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000,
      background: scrolled ? "rgba(10,22,40,0.92)" : "transparent",
      backdropFilter: scrolled ? "blur(12px)" : "none",
      transition: "background 0.4s ease, backdrop-filter 0.4s ease",
      borderBottom: scrolled ? "1px solid rgba(255,255,255,0.06)" : "none",
    }}>
      <div style={{
        maxWidth: 1280, margin: "0 auto", padding: "16px 24px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <a href="#" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}
          style={{
            fontFamily: F.display, fontWeight: 600, fontSize: 18,
            color: C.white, letterSpacing: "0.15em", textDecoration: "none",
          }}>
          KENTARO YOSHINAGA
        </a>

        {/* Desktop menu */}
        <div style={{ display: "flex", gap: 32, alignItems: "center" }}
          className="hidden md:flex">
          {NAV_ITEMS.map((item) => (
            <a key={item.label} href={item.href}
              onClick={(e) => { e.preventDefault(); handleNav(item.href); }}
              style={{
                fontFamily: F.sans, fontSize: 13, fontWeight: 400,
                color: "rgba(255,255,255,0.8)", textDecoration: "none",
                letterSpacing: "0.08em", position: "relative", paddingBottom: 4,
                transition: "color 0.3s ease",
              }}
              onMouseEnter={(e) => e.target.style.color = C.gold}
              onMouseLeave={(e) => e.target.style.color = "rgba(255,255,255,0.8)"}
            >
              {item.label}
            </a>
          ))}
        </div>

        {/* Mobile hamburger */}
        <button className="md:hidden" onClick={() => setMenuOpen(!menuOpen)}
          style={{ background: "none", border: "none", color: C.white, cursor: "pointer" }}
          aria-label="メニュー">
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden" style={{
          background: "rgba(10,22,40,0.97)", backdropFilter: "blur(16px)",
          padding: "24px", borderTop: "1px solid rgba(255,255,255,0.06)",
        }}>
          {NAV_ITEMS.map((item) => (
            <a key={item.label} href={item.href}
              onClick={(e) => { e.preventDefault(); handleNav(item.href); }}
              style={{
                display: "block", padding: "14px 0", fontFamily: F.sans, fontSize: 16,
                color: "rgba(255,255,255,0.8)", textDecoration: "none",
                borderBottom: "1px solid rgba(255,255,255,0.06)",
              }}>
              {item.label}
            </a>
          ))}
        </div>
      )}
    </nav>
  );
}

/* ─── HERO ─── */
function Hero() {
  return (
    <section style={{
      height: "100vh", minHeight: 600, position: "relative",
      background: `linear-gradient(135deg, ${C.navy} 0%, #1B2D4A 50%, ${C.navy} 100%)`,
      display: "flex", flexDirection: "column", justifyContent: "flex-end",
      padding: "0 24px 80px",
    }}>
      {/* Subtle grid overlay */}
      <div style={{
        position: "absolute", inset: 0, opacity: 0.03,
        backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
        backgroundSize: "60px 60px",
      }} />

      <div style={{ maxWidth: 1280, margin: "0 auto", width: "100%", position: "relative", zIndex: 1 }}>
        <p className="hero-text-1" style={{
          fontFamily: F.display, fontStyle: "italic", color: C.gold,
          fontSize: "clamp(14px, 2vw, 18px)", letterSpacing: "0.12em", marginBottom: 20,
        }}>
          From the Mound to the World
        </p>
        <h1 className="hero-text-2" style={{
          fontFamily: F.serif, color: C.white, fontWeight: 700,
          fontSize: "clamp(36px, 6vw, 76px)", lineHeight: 1.3, marginBottom: 32,
        }}>
          野球が教えてくれたこと、<br />すべてを次の挑戦へ。
        </h1>
        <div className="hero-text-3" style={{ marginBottom: 8 }}>
          <span style={{ fontFamily: F.sans, color: C.lightGray, fontSize: 16, fontWeight: 300 }}>
            吉永 健太朗
          </span>
          <span style={{ fontFamily: F.display, color: C.lightGray, fontSize: 16, fontStyle: "italic", marginLeft: 8 }}>
            ― Kentaro Yoshinaga
          </span>
        </div>
        <p className="hero-text-4" style={{
          fontFamily: F.sans, color: C.lightGray, fontSize: 14, letterSpacing: "0.15em", fontWeight: 300,
        }}>
          甲子園優勝投手 / スポーツ人材支援 / Hi5Tokyo 設立者
        </p>
      </div>

      {/* Scroll indicator */}
      <div style={{
        position: "absolute", bottom: 28, left: "50%", transform: "translateX(-50%)",
        display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
      }}>
        <span style={{ fontFamily: F.display, color: "rgba(255,255,255,0.4)", fontSize: 12, letterSpacing: "0.2em" }}>
          Scroll
        </span>
        <ChevronDown size={18} color="rgba(255,255,255,0.4)" style={{ animation: "bounce 2s infinite" }} />
      </div>
    </section>
  );
}

/* ─── ABOUT ─── */
const TIMELINE = [
  { year: "2009-2011", label: "日大三高", active: false },
  { year: "2012-2015", label: "早稲田大学", active: false },
  { year: "2016-2019", label: "JR東日本", active: false },
  { year: "2019-", label: "パーソルキャリア", active: false },
  { year: "2023-", label: "Hi5 Tokyo設立", active: true },
];

function About() {
  return (
    <section id="about" style={{ background: C.offWhite, padding: "100px 24px" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <FadeIn>
          <p style={{ fontFamily: F.display, fontStyle: "italic", color: C.gold, fontSize: 14, letterSpacing: "0.15em", marginBottom: 12 }}>
            About
          </p>
        </FadeIn>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 48 }}>
          {/* Photo placeholder */}
          <FadeIn delay={0.15} className="w-full md:w-2/5" style={{ flex: "0 1 360px", minWidth: 240 }}>
            <div style={{ maxWidth: 360, width: "100%", margin: "0 auto" }}>
              <div style={{ position: "relative" }}>
                <div style={{
                  width: "100%", aspectRatio: "3/4", borderRadius: 4,
                  background: `url(/images/profile.jpg) center/cover no-repeat`,
                  position: "relative", overflow: "hidden",
                }} />
                <div style={{
                  position: "absolute", top: -8, right: -8, bottom: 8, left: 8,
                  border: `1px solid ${C.gold}`, borderRadius: 4, pointerEvents: "none", zIndex: -1,
                }} />
              </div>
            </div>
          </FadeIn>

          {/* Text */}
          <FadeIn delay={0.3} className="flex-1" style={{ flex: "1 1 280px", minWidth: 280 }}>
            <p style={{ fontFamily: F.serif, color: C.charcoal, fontSize: 22, fontWeight: 600, marginBottom: 4 }}>
              吉永 健太朗
            </p>
            <p style={{ fontFamily: F.sans, color: C.midGray, fontSize: 14, marginBottom: 24 }}>
              よしなが けんたろう ― 1993年10月13日 / 東京都日野市出身
            </p>
            <p style={{
              fontFamily: F.sans, color: C.midGray, fontSize: 16, lineHeight: 2.0, marginBottom: 0,
            }}>
              東京都日野市で生まれ育ち、小学校から野球一筋の人生を歩んできました。
              日大三高時代には2011年夏の甲子園で優勝を経験。早稲田大学、JR東日本と
              野球を続けましたが、2019年に現役を引退。
              <br /><br />
              <span style={{ fontFamily: F.serif, fontStyle: "normal", color: C.charcoal }}>
                "野球しか知らない自分"がどう社会で生きていくのか――
              </span>
              <br />
              その問いと向き合い続けた経験が、今の活動のすべての原点になっています。
            </p>
          </FadeIn>
        </div>

        {/* Timeline */}
        <FadeIn delay={0.4}>
          <div className="timeline-track" style={{
            marginTop: 64, overflowX: "auto", paddingBottom: 16,
          }}>
            <div style={{ display: "flex", alignItems: "center", minWidth: 700, padding: "0 16px" }}>
              {TIMELINE.map((t, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", flex: 1 }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: 100 }}>
                    <div style={{
                      width: 14, height: 14, borderRadius: "50%",
                      background: t.active ? C.gold : C.navy,
                      border: t.active ? `3px solid ${C.gold}` : "3px solid rgba(10,22,40,0.3)",
                      boxShadow: t.active ? `0 0 12px rgba(200,168,78,0.4)` : "none",
                    }} />
                    <p style={{ fontFamily: F.display, fontSize: 13, color: t.active ? C.gold : C.midGray, marginTop: 8, fontWeight: 600 }}>
                      {t.year}
                    </p>
                    <p style={{ fontFamily: F.sans, fontSize: 12, color: t.active ? C.charcoal : C.midGray, fontWeight: t.active ? 700 : 400 }}>
                      {t.label}
                    </p>
                  </div>
                  {i < TIMELINE.length - 1 && (
                    <div style={{ flex: 1, height: 2, background: "rgba(10,22,40,0.15)", marginBottom: 36 }} />
                  )}
                </div>
              ))}
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

/* ─── ACHIEVEMENTS ─── */
const ACHIEVEMENTS = [
  { year: "2011", title: "甲子園優勝（2011年夏）", desc: "日大三高のエースとして全国制覇。決勝は11-0で光星学院を破る" },
  { year: "2012-2015", title: "早稲田大学野球部", desc: "東京六大学リーグで投手として活躍" },
  { year: "2016-2019", title: "JR東日本硬式野球部", desc: "社会人野球の舞台で投手としてチームに貢献" },
  { year: "2019-", title: "パーソルキャリア入社", desc: "引退後、ビジネスの世界で新たなキャリアを構築" },
  { year: "2020-", title: "コンテンツクリエイター", desc: "YouTube・Instagramで野球技術指導コンテンツを発信。フォロワー1.1万人" },
  { year: "2023-", title: "Hi5 Tokyo 設立", desc: "ベースボール5チーム設立。目標日本一、Hi5系列チームの全国展開" },
];

function Achievements() {
  return (
    <section id="achievements" style={{ background: C.navy, padding: "100px 24px" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <FadeIn>
          <p style={{ fontFamily: F.display, fontStyle: "italic", color: C.gold, fontSize: 14, letterSpacing: "0.15em", marginBottom: 12 }}>
            Achievements
          </p>
          <h2 style={{ fontFamily: F.serif, color: C.white, fontSize: "clamp(32px, 5vw, 48px)", fontWeight: 600, marginBottom: 56 }}>
            これまでの歩み
          </h2>
        </FadeIn>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
          gap: 24,
        }}>
          {ACHIEVEMENTS.map((a, i) => (
            <FadeIn key={i} delay={i * 0.1}>
              <div className="card-hover" style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 6, padding: 28, position: "relative", overflow: "hidden",
                height: "100%",
              }}>
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: C.gold }} />
                <p style={{ fontFamily: F.display, color: C.gold, fontSize: 14, letterSpacing: "0.1em", marginBottom: 8 }}>
                  {a.year}
                </p>
                <h3 style={{ fontFamily: F.serif, color: C.white, fontSize: 20, fontWeight: 600, marginBottom: 10, lineHeight: 1.4 }}>
                  {a.title}
                </h3>
                <p style={{ fontFamily: F.sans, color: C.lightGray, fontSize: 14, lineHeight: 1.7 }}>
                  {a.desc}
                </p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── STORY (Turning Point) ─── */
const STORY_BLOCKS = [
  {
    text: "2019年、野球選手としてのキャリアに終止符を打ちました。\n小学校から約20年間、野球がすべてだった人生。\n引退を決めたとき、\"自分には野球しかない\"という恐怖に押しつぶされそうでした。",
  },
  {
    text: "\"甲子園優勝投手\"という肩書きはあっても、\n社会では何者でもない自分。\n名刺交換のやり方も、ビジネスメールの書き方も知らない。\n毎日が不安と焦りの連続でした。",
  },
  {
    text: "それでも、野球を通じて学んだ\"諦めない力\"は確かに自分の中にありました。\n一つひとつ、できないことをできるようにしていく。\nそれは、マウンドの上でやってきたことと同じでした。",
  },
];

function Story() {
  return (
    <section id="story" style={{
      background: `linear-gradient(180deg, ${C.navy} 0%, #0D1F3C 50%, ${C.navy} 100%)`,
      backgroundAttachment: "fixed",
      padding: "120px 24px",
      position: "relative",
    }}>
      {/* Subtle radial glow */}
      <div style={{
        position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)",
        width: 600, height: 600, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(200,168,78,0.04) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />

      <div style={{ maxWidth: 760, margin: "0 auto", position: "relative", zIndex: 1 }}>
        <FadeIn>
          <p style={{ fontFamily: F.display, fontStyle: "italic", color: C.gold, fontSize: 14, letterSpacing: "0.15em", marginBottom: 12 }}>
            Turning Point
          </p>
          <h2 style={{
            fontFamily: F.serif, color: C.white, fontSize: "clamp(36px, 6vw, 64px)", fontWeight: 700,
            marginBottom: 72, lineHeight: 1.25,
          }}>
            あの日、野球が終わった
          </h2>
        </FadeIn>

        {STORY_BLOCKS.map((b, i) => (
          <FadeIn key={i} delay={i * 0.2}>
            <div style={{
              borderLeft: `3px solid ${C.gold}`,
              paddingLeft: 28, marginBottom: 56,
            }}>
              <p style={{
                fontFamily: F.serif, color: C.white, fontSize: "clamp(17px, 2.5vw, 22px)",
                lineHeight: 2.0, whiteSpace: "pre-line",
              }}>
                {b.text}
              </p>
            </div>
          </FadeIn>
        ))}

        <FadeIn delay={0.6}>
          <p style={{
            fontFamily: F.serif, color: C.gold, fontSize: 18, textAlign: "center",
            fontStyle: "italic", marginTop: 32,
          }}>
            ― だから今、伝えたいことがある。
          </p>
        </FadeIn>
      </div>
    </section>
  );
}

/* ─── VISION ─── */
const PILLARS = [
  { num: "01", title: "野球の楽しさを伝え続けること", desc: "技術指導やコンテンツを通じて、野球の面白さを次世代に届ける" },
  { num: "02", title: "セカンドキャリアのリアルを発信すること", desc: "引退後の葛藤と成長を包み隠さず発信し、同じ悩みを持つ人の力になる" },
  { num: "03", title: "新しいスポーツ文化をつくること", desc: "ベースボール5やイベントを通じて、誰もがスポーツを楽しめる場を創る" },
];

function Vision() {
  return (
    <section id="vision" style={{ background: C.offWhite, padding: "120px 24px" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", textAlign: "center" }}>
        <FadeIn>
          <p style={{ fontFamily: F.display, fontStyle: "italic", color: C.gold, fontSize: 14, letterSpacing: "0.15em", marginBottom: 12 }}>
            Vision
          </p>
          <h2 style={{
            fontFamily: F.serif, color: C.charcoal, fontSize: "clamp(36px, 6vw, 68px)", fontWeight: 700,
            marginBottom: 40, lineHeight: 1.3,
          }}>
            "引退の先"にも、<br />人生は続く。
          </h2>
        </FadeIn>

        <FadeIn delay={0.15}>
          <p style={{
            fontFamily: F.sans, color: C.midGray, fontSize: "clamp(15px, 2vw, 17px)",
            lineHeight: 2.0, maxWidth: 720, margin: "0 auto 72px",
          }}>
            野球選手として最高の舞台を経験させてもらいました。
            でも、引退後に気づいたことがあります。
            野球で培った力――努力する習慣、チームで戦う力、
            プレッシャーの中で結果を出す力――は、
            どんなフィールドでも武器になるということ。
          </p>
        </FadeIn>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: 32,
          marginBottom: 72,
        }}>
          {PILLARS.map((p, i) => (
            <FadeIn key={i} delay={0.2 + i * 0.15}>
              <div style={{
                padding: "40px 28px", textAlign: "center",
                background: C.white, borderRadius: 6,
                boxShadow: "0 2px 20px rgba(0,0,0,0.04)",
                height: "100%",
              }}>
                <p style={{ fontFamily: F.display, fontSize: 48, color: C.gold, fontWeight: 600, marginBottom: 8 }}>
                  {p.num}
                </p>
                <div style={{ width: 40, height: 1, background: C.gold, margin: "0 auto 16px" }} />
                <h3 style={{ fontFamily: F.serif, color: C.charcoal, fontSize: 19, fontWeight: 600, marginBottom: 12, lineHeight: 1.5 }}>
                  {p.title}
                </h3>
                <p style={{ fontFamily: F.sans, color: C.midGray, fontSize: 14, lineHeight: 1.7 }}>
                  {p.desc}
                </p>
              </div>
            </FadeIn>
          ))}
        </div>

        <FadeIn delay={0.5}>
          <p style={{
            fontFamily: F.serif, color: C.charcoal, fontSize: "clamp(17px, 2.5vw, 20px)",
            lineHeight: 1.8,
          }}>
            一人でも多くの人が、スポーツを通じて"次の自分"に出会えるように。
          </p>
        </FadeIn>
      </div>
    </section>
  );
}

/* ─── ACTIVITIES ─── */
const ACTIVITIES = [
  {
    label: "YOUTUBE", title: "【公式】吉永健太朗のシンカーちゃんねる",
    desc: "栄光や挫折経験をもとに解説動画を配信。コラボ依頼受付中。",
    gradient: "linear-gradient(135deg, #FF0000, #CC0000)", main: true,
    image: "/images/activities/youtube.jpg",
    link: "https://youtube.com/@yoshinaga.k89",
  },
  {
    label: "INSTAGRAM", title: "@k.yoshinaga89",
    desc: "野球技術のリール動画を中心に発信（フォロワー1.1万人）",
    gradient: "linear-gradient(135deg, #E1306C, #F77737)",
    image: "/images/activities/instagram.jpg",
    link: "https://www.instagram.com/k.yoshinaga89",
  },
  {
    label: "BASEBALL5", title: "Hi5 Tokyo",
    desc: "ベースボール5チームの運営。日本一奪還を目標に活動。スポンサー募集中。",
    gradient: `linear-gradient(135deg, ${C.gold}, #D4AF37)`,
    image: "/images/activities/hi5tokyo.jpg",
    link: "https://www.instagram.com/hi5tokyo",
  },
  {
    label: "COACHING", title: "個別野球指導",
    desc: "LINE経由でピッチング指導・技術相談を受付中",
    gradient: "linear-gradient(135deg, #4A7C59, #3D6B4A)",
    image: "/images/activities/coaching.jpg",
    link: "https://lin.ee/yLJgt0o",
  },
  {
    label: "BUSINESS", title: "パーソルキャリア株式会社",
    desc: "会社員として、アスリートのセカンドキャリアの実例を体現",
    gradient: `linear-gradient(135deg, #1B2D4A, ${C.navy})`,
    image: "/images/activities/doda.jpg",
    link: "https://dodasports.doda.jp",
  },
];

function ActivityCard({ item }) {
  const inner = (
    <div className="activity-card" style={{
      borderRadius: 8, overflow: "hidden", cursor: "pointer",
      position: "relative", height: "100%",
    }}>
      <div style={{ overflow: "hidden" }}>
        <div className="thumb-img" style={{
          aspectRatio: item.main ? "16/9" : "4/3",
          background: item.image ? `url(${item.image}) center/cover no-repeat` : item.gradient,
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "transform 0.5s ease",
        }}>
          {!item.image && (
            <span style={{ fontFamily: F.marquee, fontSize: item.main ? 36 : 24, color: "rgba(255,255,255,0.15)", fontWeight: 700, letterSpacing: "0.1em" }}>
              {item.label}
            </span>
          )}
        </div>
      </div>
      {/* Overlay */}
      <div className="overlay" style={{
        position: "absolute", inset: 0,
        background: "rgba(10,22,40,0.6)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <div style={{
          width: 52, height: 52, borderRadius: "50%", border: "2px solid white",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <ExternalLink size={20} color="white" />
        </div>
      </div>
      {/* Label */}
      <div style={{ position: "absolute", top: 12, left: 12 }}>
        <span style={{
          fontFamily: F.marquee, fontSize: 10, letterSpacing: "0.12em",
          background: "rgba(10,22,40,0.7)", color: C.white, padding: "4px 10px",
          borderRadius: 3, fontWeight: 500,
        }}>
          {item.label}
        </span>
      </div>
      {/* Text */}
      <div style={{ padding: "16px 16px 20px", background: "rgba(255,255,255,0.03)" }}>
        <h3 style={{ fontFamily: F.serif, color: C.white, fontSize: item.main ? 20 : 16, fontWeight: 600, marginBottom: 6, lineHeight: 1.4 }}>
          {item.title}
        </h3>
        <p style={{ fontFamily: F.sans, color: C.lightGray, fontSize: 13, lineHeight: 1.6 }}>
          {item.desc}
        </p>
      </div>
    </div>
  );

  if (item.link) {
    return (
      <a href={item.link} target="_blank" rel="noopener noreferrer" style={{ display: "block", height: "100%", textDecoration: "none" }}>
        {inner}
      </a>
    );
  }
  return inner;
}

function Activities() {
  return (
    <section id="activities" style={{ background: C.navy, padding: "100px 24px" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <FadeIn>
          <p style={{ fontFamily: F.display, fontStyle: "italic", color: C.gold, fontSize: 14, letterSpacing: "0.15em", marginBottom: 12 }}>
            Activities
          </p>
          <h2 style={{ fontFamily: F.serif, color: C.white, fontSize: "clamp(32px, 5vw, 48px)", fontWeight: 600, marginBottom: 56 }}>
            現在の活動
          </h2>
        </FadeIn>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
          gap: 20,
        }}>
          {ACTIVITIES.map((item, i) => (
            <FadeIn key={i} delay={0.1 + i * 0.1}>
              <ActivityCard item={{ ...item, main: false }} />
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── ARTICLES ─── */
const ARTICLES = [
  { cat: "PITCHING", catJa: "野球技術", title: "トクさんTV出演", date: "2025.04.10", color: "#4A7C59", url: "https://youtu.be/TVlH2C9kaTg?si=kP1OkevcjHQS_GNc", image: "https://img.youtube.com/vi/TVlH2C9kaTg/maxresdefault.jpg" },
  { cat: "CAREER", catJa: "セカンドキャリア", title: "日大三で甲子園優勝投手→早稲田大の「ドラ1候補」吉永健太朗30歳は人材大手の会社員になっていた！", date: "2025.03.28", color: C.terra, url: "https://number.bunshun.jp/articles/-/860062", image: "https://number.ismcdn.jp/mwimgs/6/8/1200/img_68dffa2196aaaab2f3be36654a18111f423516.jpg" },
  { cat: "BASEBALL5", catJa: "Hi5 Tokyo", title: "甲子園優勝投手の新たな目標『スポーツを通じて家族と共に成長したい』", date: "2025.03.15", color: C.gold, url: "https://dodasports.doda.jp/magazine/3756/", image: "/images/articles/doda-article.jpg" },
  { cat: "COLUMN", catJa: "コラム", title: "甲子園のヒーロー吉永健太朗はなぜプロに進めなかったのか。「いろいろと手を加えてしまったのがいけなかった」", date: "2025.02.20", color: "#6B7280", url: "https://sportiva.shueisha.co.jp/clm/baseball/hs_other/2022/04/14/post_27/", image: "https://sportiva.shueisha.co.jp/clm/baseball/hs_other/2022/images/cf161bdc1d8e86c275c7c8d52622fcba218a2b3e.jpg" },
];

function Articles() {
  return (
    <section id="articles" style={{ background: C.offWhite, padding: "100px 24px" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <FadeIn>
          <p style={{ fontFamily: F.display, fontStyle: "italic", color: C.gold, fontSize: 14, letterSpacing: "0.15em", marginBottom: 12 }}>
            Articles
          </p>
          <h2 style={{ fontFamily: F.serif, color: C.charcoal, fontSize: "clamp(32px, 5vw, 48px)", fontWeight: 600, marginBottom: 56 }}>
            記事
          </h2>
        </FadeIn>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
          gap: 28,
        }}>
          {ARTICLES.map((a, i) => (
            <FadeIn key={i} delay={i * 0.1}>
              <a href={a.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none", display: "block" }}>
              <div className="article-card" style={{ cursor: "pointer", borderRadius: 6, overflow: "hidden", background: C.white, boxShadow: "0 2px 12px rgba(0,0,0,0.04)", transition: "box-shadow 0.3s ease" }}>
                <div style={{ overflow: "hidden" }}>
                  <div className="article-thumb" style={{
                    aspectRatio: "16/9",
                    background: a.image ? `url(${a.image}) center/cover no-repeat` : `linear-gradient(135deg, ${a.color}22, ${a.color}44)`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    transition: "transform 0.5s ease",
                  }}>
                    {!a.image && (
                      <span style={{ fontFamily: F.marquee, fontSize: 20, color: `${a.color}55`, fontWeight: 700, letterSpacing: "0.1em" }}>
                        {a.cat}
                      </span>
                    )}
                  </div>
                </div>
                <div style={{ padding: "20px 20px 24px" }}>
                  <span style={{
                    fontFamily: F.sans, fontSize: 11, fontWeight: 700,
                    background: C.gold, color: C.navy, padding: "3px 10px",
                    borderRadius: 3, display: "inline-block", marginBottom: 12,
                  }}>
                    {a.catJa}
                  </span>
                  <h3 style={{ fontFamily: F.serif, color: C.charcoal, fontSize: 18, fontWeight: 600, marginBottom: 10, lineHeight: 1.5 }}>
                    {a.title}
                  </h3>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <p style={{ fontFamily: F.display, color: C.midGray, fontSize: 14 }}>
                      {a.date}
                    </p>
                    <span style={{ fontFamily: F.sans, color: C.gold, fontSize: 13, fontWeight: 500 }}>
                      続きを読む →
                    </span>
                  </div>
                </div>
              </div>
              </a>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── CONTACT ─── */
const INQUIRY_TYPES = [
  "野球指導の相談",
  "講演・イベント出演依頼",
  "メディア取材",
  "スポンサーシップ・協賛",
  "Hi5 Tokyoについて",
  "その他",
];

function Contact() {
  const [form, setForm] = useState({ name: "", email: "", type: "", message: "" });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (field) => (e) => {
    setForm({ ...form, [field]: e.target.value });
    if (errors[field]) setErrors({ ...errors, [field]: null });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = "お名前を入力してください";
    if (!form.email.trim() || !form.email.includes("@")) errs.email = "有効なメールアドレスを入力してください";
    if (!form.message.trim()) errs.message = "メッセージを入力してください";
    if (Object.keys(errs).length) { setErrors(errs); return; }

    const subject = `[お問合せ] ${form.type || "その他"} - ${form.name}`;
    const body = `お名前: ${form.name}\nメールアドレス: ${form.email}\n種別: ${form.type || "未選択"}\n\n${form.message}`;
    window.location.href = `mailto:k.yoshinaga89@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSubmitted(true);
  };

  const inputStyle = {
    width: "100%", background: "transparent", border: "none",
    borderBottom: "1px solid rgba(255,255,255,0.25)",
    padding: "12px 0", color: C.white, fontFamily: F.sans, fontSize: 15,
    outline: "none", transition: "border-color 0.3s ease",
  };

  return (
    <section id="contact" style={{ background: C.navy, padding: "100px 24px" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 56 }}>
          {/* Left */}
          <FadeIn className="flex-1" style={{ minWidth: 280 }}>
            <p style={{ fontFamily: F.display, fontStyle: "italic", color: C.gold, fontSize: 14, letterSpacing: "0.15em", marginBottom: 12 }}>
              Contact
            </p>
            <h2 style={{ fontFamily: F.serif, color: C.white, fontSize: "clamp(32px, 5vw, 48px)", fontWeight: 600, marginBottom: 20 }}>
              お問合せ
            </h2>
            <p style={{ fontFamily: F.sans, color: C.lightGray, fontSize: 15, lineHeight: 1.8, marginBottom: 40 }}>
              野球指導のご相談、講演・メディア出演のご依頼、
              スポンサーシップに関するお問合せなど、
              お気軽にご連絡ください。
            </p>
            <div style={{ display: "flex", gap: 20 }}>
              {[
                { icon: <CirclePlay size={22} />, label: "YouTube", href: "https://youtube.com/@yoshinaga.k89" },
                { icon: <Camera size={22} />, label: "Instagram", href: "https://www.instagram.com/k.yoshinaga89" },
                { icon: <MessageCircle size={22} />, label: "LINE", href: "https://lin.ee/yLJgt0o" },
              ].map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" style={{
                  color: "rgba(255,255,255,0.6)", transition: "color 0.3s ease",
                }}
                  onMouseEnter={(e) => e.currentTarget.style.color = C.gold}
                  onMouseLeave={(e) => e.currentTarget.style.color = "rgba(255,255,255,0.6)"}
                  aria-label={s.label}>
                  {s.icon}
                </a>
              ))}
            </div>
          </FadeIn>

          {/* Right - Form */}
          <FadeIn delay={0.2} className="flex-1" style={{ minWidth: 320 }}>
            {submitted ? (
              <div style={{
                background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 8, padding: 48, textAlign: "center",
              }}>
                <div style={{ width: 56, height: 56, borderRadius: "50%", background: C.gold, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
                  <Send size={24} color={C.navy} />
                </div>
                <h3 style={{ fontFamily: F.serif, color: C.white, fontSize: 22, marginBottom: 12 }}>
                  ありがとうございます
                </h3>
                <p style={{ fontFamily: F.sans, color: C.lightGray, fontSize: 15 }}>
                  お問合せを受け付けました。<br />内容を確認の上、折り返しご連絡いたします。
                </p>
              </div>
            ) : (
              <div style={{
                background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 8, padding: "40px 36px",
              }}>
                <div style={{ marginBottom: 28 }}>
                  <label style={{ fontFamily: F.sans, color: C.lightGray, fontSize: 12, letterSpacing: "0.08em", marginBottom: 4, display: "block" }}>
                    お名前 <span style={{ color: C.terra }}>*</span>
                  </label>
                  <input type="text" value={form.name} onChange={handleChange("name")}
                    placeholder="山田 太郎"
                    style={inputStyle}
                    onFocus={(e) => e.target.style.borderBottomColor = C.gold}
                    onBlur={(e) => e.target.style.borderBottomColor = "rgba(255,255,255,0.25)"} />
                  {errors.name && <p style={{ color: C.terra, fontSize: 12, marginTop: 6, fontFamily: F.sans }}>{errors.name}</p>}
                </div>

                <div style={{ marginBottom: 28 }}>
                  <label style={{ fontFamily: F.sans, color: C.lightGray, fontSize: 12, letterSpacing: "0.08em", marginBottom: 4, display: "block" }}>
                    メールアドレス <span style={{ color: C.terra }}>*</span>
                  </label>
                  <input type="email" value={form.email} onChange={handleChange("email")}
                    placeholder="example@email.com"
                    style={inputStyle}
                    onFocus={(e) => e.target.style.borderBottomColor = C.gold}
                    onBlur={(e) => e.target.style.borderBottomColor = "rgba(255,255,255,0.25)"} />
                  {errors.email && <p style={{ color: C.terra, fontSize: 12, marginTop: 6, fontFamily: F.sans }}>{errors.email}</p>}
                </div>

                <div style={{ marginBottom: 28 }}>
                  <label style={{ fontFamily: F.sans, color: C.lightGray, fontSize: 12, letterSpacing: "0.08em", marginBottom: 4, display: "block" }}>
                    お問合せ種別
                  </label>
                  <select value={form.type} onChange={handleChange("type")}
                    style={{
                      ...inputStyle, cursor: "pointer",
                      color: form.type ? C.white : "rgba(255,255,255,0.4)",
                    }}
                    onFocus={(e) => e.target.style.borderBottomColor = C.gold}
                    onBlur={(e) => e.target.style.borderBottomColor = "rgba(255,255,255,0.25)"}>
                    <option value="" style={{ background: C.navy }}>選択してください</option>
                    {INQUIRY_TYPES.map((t) => (
                      <option key={t} value={t} style={{ background: C.navy, color: C.white }}>{t}</option>
                    ))}
                  </select>
                </div>

                <div style={{ marginBottom: 36 }}>
                  <label style={{ fontFamily: F.sans, color: C.lightGray, fontSize: 12, letterSpacing: "0.08em", marginBottom: 4, display: "block" }}>
                    メッセージ <span style={{ color: C.terra }}>*</span>
                  </label>
                  <textarea value={form.message} onChange={handleChange("message")}
                    placeholder="お問合せ内容をご記入ください"
                    rows={5}
                    style={{ ...inputStyle, resize: "vertical", lineHeight: 1.7 }}
                    onFocus={(e) => e.target.style.borderBottomColor = C.gold}
                    onBlur={(e) => e.target.style.borderBottomColor = "rgba(255,255,255,0.25)"} />
                  {errors.message && <p style={{ color: C.terra, fontSize: 12, marginTop: 6, fontFamily: F.sans }}>{errors.message}</p>}
                </div>

                <button onClick={handleSubmit}
                  style={{
                    width: "100%", padding: "16px", background: C.gold, color: C.navy,
                    fontFamily: F.sans, fontWeight: 700, fontSize: 15,
                    border: "none", borderRadius: 6, cursor: "pointer",
                    transition: "transform 0.2s ease, filter 0.2s ease",
                  }}
                  onMouseEnter={(e) => { e.target.style.transform = "scale(1.02)"; e.target.style.filter = "brightness(1.1)"; }}
                  onMouseLeave={(e) => { e.target.style.transform = "scale(1)"; e.target.style.filter = "brightness(1)"; }}>
                  送信する
                </button>
              </div>
            )}
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

/* ─── FOOTER ─── */
function Footer() {
  return (
    <footer style={{ background: C.footerBg, padding: "56px 24px 40px", textAlign: "center" }}>
      <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        style={{
          background: "none", border: "none", color: C.gold, cursor: "pointer",
          fontFamily: F.display, fontSize: 13, letterSpacing: "0.15em",
          display: "flex", alignItems: "center", gap: 8, margin: "0 auto 40px",
        }}>
        <ArrowUp size={16} /> Back to Top
      </button>

      <p style={{
        fontFamily: F.display, color: C.white, fontSize: "clamp(20px, 3vw, 28px)",
        letterSpacing: "0.2em", fontWeight: 600, marginBottom: 24,
      }}>
        KENTARO YOSHINAGA
      </p>

      <div style={{ display: "flex", gap: 24, justifyContent: "center", marginBottom: 28 }}>
        {[
          { icon: <CirclePlay size={20} />, label: "YouTube", href: "https://youtube.com/@yoshinaga.k89" },
          { icon: <Camera size={20} />, label: "Instagram", href: "https://www.instagram.com/k.yoshinaga89" },
          { icon: <MessageCircle size={20} />, label: "LINE", href: "https://lin.ee/yLJgt0o" },
        ].map((s) => (
          <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" style={{
            color: "rgba(255,255,255,0.5)", transition: "color 0.3s ease",
          }}
            onMouseEnter={(e) => e.currentTarget.style.color = C.gold}
            onMouseLeave={(e) => e.currentTarget.style.color = "rgba(255,255,255,0.5)"}
            aria-label={s.label}>
            {s.icon}
          </a>
        ))}
      </div>

      <p style={{ fontFamily: F.sans, color: "rgba(255,255,255,0.35)", fontSize: 12 }}>
        © 2025 Kentaro Yoshinaga. All rights reserved.
      </p>
    </footer>
  );
}

/* ─── MAIN APP ─── */
export default function KentaroYoshinagaSite() {
  return (
    <div style={{ fontFamily: F.sans, overflowX: "hidden" }}>
      <Navbar />
      <Hero />

      {/* Marquee 1 */}
      <Marquee
        text="BASEBALL × SECOND CAREER × CONTENT CREATOR × Hi5 TOKYO × "
        bgColor={C.gold}
        textColor={C.navy}
        fontSize="clamp(20px, 3vw, 30px)"
        direction="left"
      />

      <About />
      <Achievements />

      {/* Marquee 2 */}
      <Marquee
        text="KOSHIEN CHAMPION 2011 × WASEDA × JR EAST × PERSOL CAREER × Hi5 TOKYO × "
        bgColor="transparent"
        textColor="rgba(255,255,255,0.12)"
        fontSize="clamp(40px, 7vw, 80px)"
        direction="right"
      />

      <Story />
      <Vision />
      <Activities />

      {/* Marquee 3 */}
      <Marquee
        text="NEVER STOP CHALLENGING × DREAM IDEA PASSION × FROM THE MOUND TO THE WORLD × "
        bgColor={C.gold}
        textColor={C.navy}
        fontSize="clamp(20px, 3vw, 30px)"
        direction="left"
      />

      <Articles />
      <Contact />
      <Footer />
    </div>
  );
}

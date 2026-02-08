import { useRef, useEffect, useState, type ReactNode } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useInView,
  useMotionValue,
  useSpring,
  animate,
} from "framer-motion";
import {
  ShieldCheck,
  Zap,
  Crown,
  Rocket,
  TrendingDown,
  Ban,
  AlertTriangle,
  Fish,
  Brain,
  Sparkles,
  Check,
  Star,
  Headset,
  MessageCircle,
  ArrowRight,
  ChevronDown,
  Monitor,
  BadgeCheck,
} from "lucide-react";

/* ─────────────────────────────────────────────
   Utility: Scroll-triggered fade-in wrapper
   ───────────────────────────────────────────── */
function FadeIn({
  children,
  className = "",
  delay = 0,
  direction = "up",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  direction?: "up" | "down" | "left" | "right";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });
  const dirMap = {
    up: { y: 48, x: 0 },
    down: { y: -48, x: 0 },
    left: { x: 48, y: 0 },
    right: { x: -48, y: 0 },
  };
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, ...dirMap[direction] }}
      animate={isInView ? { opacity: 1, x: 0, y: 0 } : {}}
      transition={{ duration: 0.7, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ─────────────────────────────────────────────
   Utility: Animated counter
   ───────────────────────────────────────────── */
function Counter({
  from,
  to,
  duration = 2,
  suffix = "",
  prefix = "",
  className = "",
}: {
  from: number;
  to: number;
  duration?: number;
  suffix?: string;
  prefix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const motionVal = useMotionValue(from);
  const spring = useSpring(motionVal, { duration: duration * 1000 });
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (isInView) motionVal.set(to);
  }, [isInView, motionVal, to]);

  useEffect(() => {
    const unsub = spring.on("change", (v) => {
      if (ref.current) {
        ref.current.textContent =
          prefix + Math.round(v).toLocaleString() + suffix;
      }
    });
    return unsub;
  }, [spring, suffix, prefix]);

  return <span ref={ref} className={className} />;
}

/* ─────────────────────────────────────────────
   Utility: Animated bar chart
   ───────────────────────────────────────────── */
function AnimatedBar({
  label,
  value,
  maxValue,
  color,
  suffix = "",
  delay = 0,
}: {
  label: string;
  value: number;
  maxValue: number;
  color: string;
  suffix?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });
  const [displayVal, setDisplayVal] = useState(0);

  useEffect(() => {
    if (isInView) {
      const ctrl = animate(0, value, {
        duration: 1.5,
        delay,
        onUpdate: (v) => setDisplayVal(Math.round(v)),
      });
      return () => ctrl.stop();
    }
  }, [isInView, value, delay]);

  return (
    <div ref={ref} className="mb-4">
      <div className="flex justify-between mb-1 text-sm">
        <span className="text-gray-300">{label}</span>
        <span className="font-bold" style={{ color }}>
          {displayVal.toLocaleString()}
          {suffix}
        </span>
      </div>
      <div className="w-full bg-[#1a1a1a] rounded-full h-3 overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          animate={isInView ? { width: `${(value / maxValue) * 100}%` } : {}}
          transition={{ duration: 1.5, delay, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Particle background for Hero
   ───────────────────────────────────────────── */
function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    const particles: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      alpha: number;
    }[] = [];
    const PARTICLE_COUNT = 80;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        size: Math.random() * 2.5 + 0.5,
        alpha: Math.random() * 0.6 + 0.1,
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(215, 0, 58, ${p.alpha})`;
        ctx.fill();

        // connect nearby particles with lines
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 150) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(215, 0, 58, ${0.08 * (1 - dist / 150)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      animationId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      style={{ opacity: 0.7 }}
    />
  );
}

/* ─────────────────────────────────────────────
   Section badge
   ───────────────────────────────────────────── */
function SectionBadge({ text }: { text: string }) {
  return (
    <span className="inline-block text-xs md:text-sm font-bold tracking-[0.2em] uppercase text-accent bg-accent/10 border border-accent/30 px-4 py-1.5 rounded-full mb-6">
      {text}
    </span>
  );
}

/* ═════════════════════════════════════════════
   1. HERO SECTION
   ═════════════════════════════════════════════ */
function HeroSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 100]);

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Particle background */}
      <ParticleField />

      {/* Diagonal accent stripe */}
      <div className="absolute -top-20 -right-20 w-[600px] h-[600px] bg-accent/5 rotate-45 blur-3xl pointer-events-none" />

      <motion.div
        style={{ opacity: heroOpacity, y: heroY }}
        className="relative z-10 text-center px-4 max-w-5xl mx-auto"
      >
        {/* Logo / Brand */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="mb-8"
        >
          <span className="text-accent font-black text-xl md:text-2xl tracking-[0.3em] uppercase">
            REGAIN Homepage
          </span>
        </motion.div>

        {/* Main headline */}
        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-black leading-tight mb-6"
        >
          毎月1万円の
          <br />
          <span className="relative inline-block">
            <span className="relative z-10">"HP家賃"</span>
            <motion.span
              className="absolute bottom-1 left-0 w-full h-3 md:h-4 bg-accent/40"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.6, delay: 0.8 }}
              style={{ originX: 0 }}
            />
          </span>
          を、
          <br />
          <span className="text-accent">今日で終わり</span>にしませんか？
        </motion.h1>

        {/* Sub copy */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="text-base sm:text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          AIを活用し、ランニングコスト
          <span className="text-white font-bold">0円</span>の
          <br className="hidden sm:block" />
          「勝てるWebサイト」をあなたの手に。
        </motion.p>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.7 }}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center"
        >
          <a
            href="#pricing"
            className="group relative inline-flex items-center gap-2 bg-accent hover:bg-accent-dark text-white font-bold px-8 py-4 rounded-lg text-lg transition-all duration-300 hover:shadow-[0_0_30px_rgba(215,0,58,0.4)]"
          >
            プランを見る
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </a>
          <a
            href="#pain"
            className="inline-flex items-center gap-2 text-gray-400 hover:text-white font-medium transition-colors"
          >
            まずは現実を知る
            <ChevronDown className="w-4 h-4 animate-bounce" />
          </a>
        </motion.div>

        {/* Trust signal */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 1.0 }}
          className="mt-12 flex flex-wrap justify-center gap-6 text-gray-500 text-sm"
        >
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-accent" />
            全額返金保証
          </span>
          <span className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-accent" />
            ランニングコスト0円
          </span>
          <span className="flex items-center gap-1.5">
            <BadgeCheck className="w-4 h-4 text-accent" />
            AI活用で自走可能
          </span>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
        animate={{ y: [0, 12, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
      >
        <ChevronDown className="w-6 h-6 text-accent/60" />
      </motion.div>
    </section>
  );
}

/* ═════════════════════════════════════════════
   2. PAIN SECTION
   ═════════════════════════════════════════════ */
function PainSection() {
  const painCards = [
    {
      icon: <Ban className="w-8 h-8" />,
      title: "ダサい",
      desc: "テンプレ感丸出しのデザイン。チームの熱量が全く伝わらない。",
    },
    {
      icon: <AlertTriangle className="w-8 h-8" />,
      title: "直せない",
      desc: "ちょっとした修正も業者依頼。返事が来るのは数日後。ブラックボックス化。",
    },
    {
      icon: <TrendingDown className="w-8 h-8" />,
      title: "高い",
      desc: "毎月1万円以上のランニングコスト。チームの強化費を圧迫し続ける。",
    },
  ];

  return (
    <section id="pain" className="relative py-24 md:py-32 px-4">
      <div className="max-w-6xl mx-auto">
        <FadeIn className="text-center mb-16">
          <SectionBadge text="The Pain" />
          <h2 className="text-3xl md:text-5xl font-black mb-4">
            スポーツチームHPの
            <span className="text-accent">残酷な現実</span>
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            あなたのチームも、こんな"三重苦"に苦しんでいませんか？
          </p>
        </FadeIn>

        {/* Pain cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {painCards.map((card, i) => (
            <FadeIn key={card.title} delay={i * 0.15}>
              <motion.div
                whileHover={{ y: -8, borderColor: "rgba(215,0,58,0.5)" }}
                className="relative bg-dark-card border border-dark-border rounded-2xl p-8 text-center transition-colors h-full"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent/10 text-accent mb-5">
                  {card.icon}
                </div>
                <h3 className="text-2xl font-black mb-3">{card.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  {card.desc}
                </p>
              </motion.div>
            </FadeIn>
          ))}
        </div>

        {/* Cost comparison */}
        <FadeIn>
          <div className="bg-dark-card border border-dark-border rounded-2xl p-6 md:p-10">
            <h3 className="text-xl md:text-2xl font-black text-center mb-8">
              <span className="text-accent">3年間</span>
              で失うコストを比較
            </h3>
            <div className="grid md:grid-cols-2 gap-8">
              {/* Traditional */}
              <div>
                <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">
                  従来の制作会社
                </p>
                <AnimatedBar
                  label="初期費用"
                  value={300000}
                  maxValue={700000}
                  color="#666"
                  suffix="円"
                />
                <AnimatedBar
                  label="月額費用（3年）"
                  value={360000}
                  maxValue={700000}
                  color="#666"
                  suffix="円"
                  delay={0.2}
                />
                <div className="mt-4 pt-4 border-t border-dark-border flex justify-between items-center">
                  <span className="text-gray-400">3年間の総コスト</span>
                  <Counter
                    from={0}
                    to={660000}
                    suffix="円"
                    className="text-2xl md:text-3xl font-black text-gray-400"
                  />
                </div>
              </div>

              {/* REGAIN */}
              <div>
                <p className="text-sm font-bold text-accent uppercase tracking-wider mb-4">
                  REGAIN Homepage
                </p>
                <AnimatedBar
                  label="初期費用（Proプラン）"
                  value={110000}
                  maxValue={700000}
                  color="#D7003A"
                  suffix="円"
                />
                <AnimatedBar
                  label="月額費用（3年）"
                  value={0}
                  maxValue={700000}
                  color="#D7003A"
                  suffix="円"
                  delay={0.2}
                />
                <div className="mt-4 pt-4 border-t border-accent/30 flex justify-between items-center">
                  <span className="text-gray-300">3年間の総コスト</span>
                  <Counter
                    from={0}
                    to={110000}
                    suffix="円"
                    className="text-2xl md:text-3xl font-black text-accent"
                  />
                </div>
              </div>
            </div>

            {/* Savings callout */}
            <FadeIn delay={0.5}>
              <div className="mt-8 text-center bg-accent/10 border border-accent/30 rounded-xl p-6">
                <p className="text-sm text-gray-400 mb-1">
                  3年間で削減できるコスト
                </p>
                <div className="text-3xl md:text-5xl font-black text-accent">
                  <Counter from={0} to={550000} prefix="最大 " suffix="円" className="" />
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  ※ 従来モデルとProプランの比較
                </p>
              </div>
            </FadeIn>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

/* ═════════════════════════════════════════════
   3. SOLUTION SECTION
   ═════════════════════════════════════════════ */
function SolutionSection() {
  const steps = [
    {
      icon: <Brain className="w-7 h-7" />,
      title: "AI Vibe Coding",
      desc: "最先端のAI技術を活用し、コードを書かずにプロ品質のWebサイトを構築。",
    },
    {
      icon: <Fish className="w-7 h-7" />,
      title: "釣り方を覚える",
      desc: "魚（HP）をもらうのではなく、魚の釣り方（AIスキル）を習得。一生モノの資産に。",
    },
    {
      icon: <Sparkles className="w-7 h-7" />,
      title: "自走する力",
      desc: "納品後の更新・修正も自分たちの手で。業者依存から完全に解放。",
    },
  ];

  return (
    <section className="relative py-24 md:py-32 px-4 overflow-hidden">
      {/* Background accent glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative max-w-6xl mx-auto">
        <FadeIn className="text-center mb-16">
          <SectionBadge text="The Solution" />
          <h2 className="text-3xl md:text-5xl font-black mb-4">
            <span className="text-accent">革命的</span>
            解決策
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            REGAINは単なるHP制作会社ではありません。
            <br className="hidden md:block" />
            AIとコーチングの力で、あなた自身が「Webの達人」になるサービスです。
          </p>
        </FadeIn>

        {/* Concept visual */}
        <FadeIn>
          <div className="relative bg-dark-card border border-dark-border rounded-2xl p-8 md:p-12 mb-12">
            <div className="flex flex-col md:flex-row items-center gap-8 md:gap-12">
              {/* Before */}
              <div className="flex-1 text-center">
                <motion.div
                  className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-800 mb-4"
                  animate={{ rotate: [0, -5, 5, 0] }}
                  transition={{ repeat: Infinity, duration: 4 }}
                >
                  <Fish className="w-10 h-10 text-gray-500" />
                </motion.div>
                <p className="text-gray-500 text-sm line-through">
                  魚をもらい続ける
                </p>
                <p className="text-gray-600 text-xs mt-1">
                  制作会社に依存し、毎月課金
                </p>
              </div>

              {/* Arrow */}
              <motion.div
                className="flex-shrink-0"
                animate={{ x: [0, 8, 0] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              >
                <ArrowRight className="w-10 h-10 text-accent rotate-90 md:rotate-0" />
              </motion.div>

              {/* After */}
              <div className="flex-1 text-center">
                <motion.div
                  className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-accent/10 border-2 border-accent mb-4"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                >
                  <Rocket className="w-10 h-10 text-accent" />
                </motion.div>
                <p className="text-white font-bold">釣り方を覚える</p>
                <p className="text-gray-400 text-xs mt-1">
                  AIスキルを習得し、自走する
                </p>
              </div>
            </div>
          </div>
        </FadeIn>

        {/* 3 pillars */}
        <div className="grid md:grid-cols-3 gap-6">
          {steps.map((step, i) => (
            <FadeIn key={step.title} delay={i * 0.15}>
              <motion.div
                whileHover={{
                  y: -6,
                  boxShadow: "0 0 40px rgba(215,0,58,0.15)",
                }}
                className="bg-dark-card border border-dark-border rounded-2xl p-8 h-full transition-all"
              >
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-accent/10 text-accent mb-5">
                  {step.icon}
                </div>
                <h3 className="text-lg font-bold mb-2">{step.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  {step.desc}
                </p>
              </motion.div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═════════════════════════════════════════════
   4. PRICING SECTION
   ═════════════════════════════════════════════ */
function PricingSection() {
  const plans = [
    {
      name: "REGAIN HP Lite",
      icon: <Zap className="w-7 h-7" />,
      price: "66,000",
      badge: null,
      tagline: "自習型AIコーチング",
      description:
        "コーチがAIを活用した作成・修正方法を教え込み、あなた自身がデザイン案から作成まで行います。",
      features: [
        "AI活用レクチャー",
        "作成マニュアル提供",
        "デザインテンプレート",
        "チャットサポート（制作期間中）",
        "ランニングコスト 0円",
      ],
      appeal: "自分でやるから圧倒的に安い。一生モノのスキルが手に入る。",
      accent: false,
    },
    {
      name: "REGAIN HP Pro",
      icon: <Crown className="w-7 h-7" />,
      price: "110,000",
      badge: "MOST POPULAR",
      tagline: "共創型AIコーチング",
      description:
        "コーチと共にデザイン構成・作成を行います。プロのクオリティと自走スキルを両立。",
      features: [
        "プロと共同デザイン設計",
        "AI活用レクチャー",
        "コーチによるレビュー&指導",
        "作成マニュアル提供",
        "チャットサポート（制作期間中）",
        "ランニングコスト 0円",
      ],
      appeal:
        "AIとプロの力を借りてブーストし、最高のHPを自分で作れるようになる。",
      accent: true,
    },
    {
      name: "REGAIN HP Business",
      icon: <Rocket className="w-7 h-7" />,
      price: "220,000",
      badge: null,
      tagline: "制作代行 + 運用移管",
      description:
        "弊社が完全に作成し、納品後にAIを使った更新方法をレクチャーします。",
      features: [
        "完全制作代行",
        "プロ品質デザイン",
        "AI運用レクチャー",
        "更新マニュアル提供",
        "チャットサポート（制作期間中）",
        "ランニングコスト 0円",
      ],
      appeal: "丸投げで最高品質を手に入れ、運用は自分でコストゼロ。",
      accent: false,
    },
  ];

  return (
    <section id="pricing" className="relative py-24 md:py-32 px-4">
      <div className="max-w-6xl mx-auto">
        <FadeIn className="text-center mb-16">
          <SectionBadge text="Pricing" />
          <h2 className="text-3xl md:text-5xl font-black mb-4">
            選べる3つの
            <span className="text-accent">武器</span>
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            すべてのプランで
            <span className="text-white font-bold">ランニングコスト0円</span>。
            <br />
            作れなければ
            <span className="text-accent font-bold">全額返金保証</span>。
          </p>
        </FadeIn>

        <div className="grid lg:grid-cols-3 gap-6 items-stretch">
          {plans.map((plan, i) => (
            <FadeIn key={plan.name} delay={i * 0.12}>
              <motion.div
                whileHover={{
                  y: -10,
                  boxShadow: plan.accent
                    ? "0 0 60px rgba(215,0,58,0.25)"
                    : "0 0 40px rgba(215,0,58,0.1)",
                }}
                className={`relative rounded-2xl p-[1px] h-full ${
                  plan.accent
                    ? "bg-gradient-to-b from-accent to-accent-dark"
                    : "bg-dark-border"
                }`}
              >
                {/* Popular badge */}
                {plan.badge && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
                    <span className="bg-accent text-white text-xs font-black px-4 py-1.5 rounded-full tracking-wider shadow-lg shadow-accent/30">
                      {plan.badge}
                    </span>
                  </div>
                )}

                <div
                  className={`relative rounded-2xl p-8 h-full flex flex-col ${
                    plan.accent ? "bg-[#0f0f0f]" : "bg-dark-card"
                  }`}
                >
                  {/* Header */}
                  <div className="mb-6">
                    <div
                      className={`inline-flex items-center justify-center w-12 h-12 rounded-xl mb-4 ${
                        plan.accent
                          ? "bg-accent/20 text-accent"
                          : "bg-gray-800 text-gray-400"
                      }`}
                    >
                      {plan.icon}
                    </div>
                    <h3 className="text-xl font-black mb-1">{plan.name}</h3>
                    <p
                      className={`text-sm font-medium ${
                        plan.accent ? "text-accent" : "text-gray-500"
                      }`}
                    >
                      {plan.tagline}
                    </p>
                  </div>

                  {/* Price */}
                  <div className="mb-6">
                    <div className="flex items-end gap-1">
                      <span className="text-sm text-gray-500">初期</span>
                      <span
                        className={`text-4xl font-black ${
                          plan.accent ? "text-white" : "text-gray-200"
                        }`}
                      >
                        ¥{plan.price}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      税込 / 月額費用なし
                    </p>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-gray-400 mb-6 leading-relaxed">
                    {plan.description}
                  </p>

                  {/* Features */}
                  <ul className="space-y-3 mb-8 flex-1">
                    {plan.features.map((f) => (
                      <li
                        key={f}
                        className="flex items-start gap-2.5 text-sm text-gray-300"
                      >
                        <Check
                          className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                            plan.accent ? "text-accent" : "text-gray-600"
                          }`}
                        />
                        {f}
                      </li>
                    ))}
                  </ul>

                  {/* Appeal */}
                  <div
                    className={`text-xs p-3 rounded-lg mb-6 ${
                      plan.accent
                        ? "bg-accent/10 text-accent border border-accent/20"
                        : "bg-gray-800/50 text-gray-400"
                    }`}
                  >
                    {plan.appeal}
                  </div>

                  {/* CTA */}
                  <a
                    href="#cta"
                    className={`block text-center font-bold py-3.5 rounded-lg transition-all duration-300 ${
                      plan.accent
                        ? "bg-accent hover:bg-accent-dark text-white hover:shadow-[0_0_30px_rgba(215,0,58,0.4)]"
                        : "bg-gray-800 hover:bg-gray-700 text-white"
                    }`}
                  >
                    無料相談する
                  </a>
                </div>
              </motion.div>
            </FadeIn>
          ))}
        </div>

        {/* Guarantee badge */}
        <FadeIn delay={0.4} className="mt-12">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 bg-dark-card border border-dark-border rounded-2xl p-6 max-w-2xl mx-auto">
            <div className="flex-shrink-0">
              <div className="w-16 h-16 rounded-full bg-accent/10 border-2 border-accent flex items-center justify-center">
                <ShieldCheck className="w-8 h-8 text-accent" />
              </div>
            </div>
            <div className="text-center sm:text-left">
              <h4 className="font-black text-lg mb-1">全額返金保証</h4>
              <p className="text-gray-400 text-sm">
                万が一HPが作成できなかった場合、いただいた費用は全額返金いたします。
                リスクゼロでお試しいただけます。
              </p>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

/* ═════════════════════════════════════════════
   5. SUPPORT SECTION
   ═════════════════════════════════════════════ */
function SupportSection() {
  return (
    <section className="relative py-24 md:py-32 px-4">
      <div className="max-w-6xl mx-auto">
        <FadeIn className="text-center mb-16">
          <SectionBadge text="Support" />
          <h2 className="text-3xl md:text-5xl font-black mb-4">
            安心の
            <span className="text-accent">バックアップ</span>
            体制
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            路頭には迷わせない。
            <br />
            作って終わりではない、その先のサポート。
          </p>
        </FadeIn>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Free support */}
          <FadeIn direction="left">
            <motion.div
              whileHover={{ y: -4 }}
              className="bg-dark-card border border-dark-border rounded-2xl p-8 h-full"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                  <MessageCircle className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <h3 className="text-lg font-black">納品後1週間</h3>
                  <span className="text-accent text-sm font-bold">無料</span>
                </div>
              </div>
              <ul className="space-y-3">
                <li className="flex items-start gap-2.5 text-sm text-gray-300">
                  <Check className="w-4 h-4 mt-0.5 text-accent flex-shrink-0" />
                  オンラインセッション1回（無料）
                </li>
                <li className="flex items-start gap-2.5 text-sm text-gray-300">
                  <Check className="w-4 h-4 mt-0.5 text-accent flex-shrink-0" />
                  チャット相談 無制限
                </li>
                <li className="flex items-start gap-2.5 text-sm text-gray-300">
                  <Check className="w-4 h-4 mt-0.5 text-accent flex-shrink-0" />
                  操作に関する質問何でもOK
                </li>
              </ul>
            </motion.div>
          </FadeIn>

          {/* Paid support */}
          <FadeIn direction="right">
            <motion.div
              whileHover={{ y: -4 }}
              className="bg-dark-card border border-dark-border rounded-2xl p-8 h-full"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                  <Headset className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <h3 className="text-lg font-black">継続サポート</h3>
                  <span className="text-gray-500 text-sm">
                    有料オプション
                  </span>
                </div>
              </div>
              <div className="space-y-4">
                <div className="bg-[#0f0f0f] rounded-xl p-4 border border-dark-border">
                  <div className="flex items-center gap-2 mb-2">
                    <Star className="w-4 h-4 text-accent" />
                    <h4 className="font-bold text-sm">REGAIN Care</h4>
                  </div>
                  <p className="text-gray-400 text-xs leading-relaxed">
                    有料会員プラン。エラー対応や修正代行を格安でサポート。
                    困った時にいつでも頼れる安心感。
                  </p>
                </div>
                <div className="bg-[#0f0f0f] rounded-xl p-4 border border-dark-border">
                  <div className="flex items-center gap-2 mb-2">
                    <Monitor className="w-4 h-4 text-accent" />
                    <h4 className="font-bold text-sm">スポット対応</h4>
                  </div>
                  <p className="text-gray-400 text-xs leading-relaxed">
                    単発のサポートセッションも購入可能。
                    必要な時だけ、プロの力を借りられます。
                  </p>
                </div>
              </div>
            </motion.div>
          </FadeIn>
        </div>

        {/* Reassurance */}
        <FadeIn delay={0.3}>
          <div className="mt-10 text-center">
            <p className="text-gray-500 text-sm max-w-md mx-auto leading-relaxed">
              「作って終わり」ではありません。
              <br />
              あなたが自信を持ってHPを運用できるまで、
              <span className="text-white font-medium">私たちは伴走します。</span>
            </p>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

/* ═════════════════════════════════════════════
   6. CTA / FOOTER SECTION
   ═════════════════════════════════════════════ */
function CTASection() {
  return (
    <section
      id="cta"
      className="relative py-24 md:py-32 px-4 overflow-hidden"
    >
      {/* Glow background */}
      <div className="absolute inset-0 bg-gradient-to-b from-dark via-accent/5 to-dark pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative max-w-3xl mx-auto text-center">
        <FadeIn>
          <h2 className="text-3xl md:text-5xl font-black mb-6 leading-tight">
            <span className="text-accent">ランニングコスト0円</span>の
            <br />
            HPを手に入れる。
          </h2>
          <p className="text-gray-400 mb-10 max-w-lg mx-auto leading-relaxed">
            無料相談では、あなたのチームに最適なプランと、
            AI活用HPの可能性をご提案します。
            <br />
            もちろん、無理な勧誘は一切ありません。
          </p>

          {/* CTA button */}
          <motion.div
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
          >
            <a
              href="#"
              className="inline-flex items-center gap-3 bg-accent hover:bg-accent-dark text-white font-black text-lg md:text-xl px-10 py-5 rounded-xl transition-all duration-300 shadow-[0_0_40px_rgba(215,0,58,0.3)] hover:shadow-[0_0_60px_rgba(215,0,58,0.5)]"
            >
              無料相談・デモ体験を予約する
              <ArrowRight className="w-6 h-6" />
            </a>
          </motion.div>

          <p className="text-gray-600 text-xs mt-6">
            ※ 30分のオンライン相談・完全無料・秘密厳守
          </p>
        </FadeIn>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-dark-border py-10 px-4">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-accent font-black text-sm tracking-[0.2em] uppercase">
            REGAIN Homepage
          </span>
        </div>
        <p className="text-gray-600 text-xs">
          &copy; {new Date().getFullYear()} REGAIN Homepage. All rights
          reserved.
        </p>
      </div>
    </footer>
  );
}

/* ═════════════════════════════════════════════
   MAIN LP COMPONENT
   ═════════════════════════════════════════════ */
export default function RegainLP() {
  return (
    <div className="bg-dark min-h-screen">
      <HeroSection />
      <PainSection />
      <SolutionSection />
      <PricingSection />
      <SupportSection />
      <CTASection />
      <Footer />
    </div>
  );
}

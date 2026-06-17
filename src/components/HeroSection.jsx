import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { projects } from "../data/portfolioData";
import "./HeroSection.css";

/* Depth slots the cards rotate through — slot 0 = farthest/smallest/back, last = nearest/largest/front */
const DEPTH_SLOTS = [
  { y: -520, scale: 0.76, zIndex: 1 },
  { y: -370, scale: 0.80, zIndex: 2 },
  { y: -220, scale: 0.84, zIndex: 3 },
  { y:  -70, scale: 0.88, zIndex: 4 },
  { y:   90, scale: 0.93, zIndex: 5 },
  { y:  255, scale: 0.98, zIndex: 6 },
  { y:  430, scale: 1.03, zIndex: 7 },
];

export default function HeroSection() {
  const sectionRef = useRef(null);
  const stackRef   = useRef(null);
  const posRefs    = useRef([]);
  const cueRef     = useRef(null);

  const [hoveredIndex, setHoveredIndex] = useState(null);
  const intervalRef    = useRef(null);
  const animateLoopRef = useRef(null);
  const offsetRef      = useRef(0);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const cards = posRefs.current.filter(Boolean);
      const slotCount = DEPTH_SLOTS.length;

      gsap.set(cards, { opacity: 1, transformOrigin: "center center" });
      gsap.set(cueRef.current, { opacity: 1 });

      // Place every card in its starting slot instantly — no animation yet
      cards.forEach((card, index) => {
        const slot = DEPTH_SLOTS[index % slotCount];
        gsap.set(card, { y: slot.y, scale: slot.scale, zIndex: slot.zIndex });
      });

      function animateLoop() {
        offsetRef.current = (offsetRef.current + 1) % slotCount;
        const offset = offsetRef.current;

        cards.forEach((card, index) => {
          const slotIndex = (index + offset) % slotCount;
          const slot = DEPTH_SLOTS[slotIndex];
          const movesToBack = slotIndex === 0; // front card wrapping around to the back

          if (movesToBack) {
            // Snap straight to the back slot — no tween, so there's no visible slide through the stack
            gsap.set(card, { y: slot.y, scale: slot.scale, zIndex: slot.zIndex });
          } else {
            gsap.set(card, { zIndex: slot.zIndex });
            gsap.to(card, {
              y: slot.y,
              scale: slot.scale,
              duration: 0.95,
              ease: "power3.inOut",
            });
          }
        });
      }

      animateLoopRef.current = animateLoop;
      intervalRef.current = setInterval(animateLoop, 1200);
    }, sectionRef);

    return () => {
      clearInterval(intervalRef.current);
      ctx.revert();
    };
  }, []);

  function handleCardEnter(index) {
    setHoveredIndex(index);
    clearInterval(intervalRef.current);

    const cards = posRefs.current.filter(Boolean);
    // Freeze every card exactly where it is — no in-flight tween keeps changing size while hovered
    gsap.killTweensOf(cards);

    // Always the same size on hover, no matter which depth slot it was animating through
    gsap.to(posRefs.current[index], { scale: 1, duration: 0.35, ease: "power2.out" });
  }

  function handleCardLeave(index) {
    setHoveredIndex(null);

    const slotCount = DEPTH_SLOTS.length;
    const slot = DEPTH_SLOTS[(index + offsetRef.current) % slotCount];

    // Hand the card back to its real depth-slot size before the loop takes over again
    gsap.to(posRefs.current[index], { scale: slot.scale, duration: 0.35, ease: "power2.out" });

    intervalRef.current = setInterval(animateLoopRef.current, 1200);
  }

  return (
    <section className="hero-section" ref={sectionRef}>
      <div className="hero-header">
        <span className="hero-label">Portfolio — 2024</span>
        <span className="hero-name">Park Subin</span>
      </div>

      <div className="hero-stage">
        <div className="archive-stack" ref={stackRef}>
          {projects.map((project, i) => {
            const positionClass = [
              "card-position",
              hoveredIndex === i && "is-hovered",
              hoveredIndex !== null && i < hoveredIndex && "is-above-hover",
              hoveredIndex !== null && i > hoveredIndex && "is-below-hover",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <div
                key={project.id}
                className={positionClass}
                ref={(el) => (posRefs.current[i] = el)}
                onMouseEnter={() => handleCardEnter(i)}
                onMouseLeave={() => handleCardLeave(i)}
              >
                <div className="card-hover-offset">
                  <div className="card-inner">
                    <div className="project-card" style={{ background: project.gradient }}>
                      {project.image && (
                        <img className="project-card-img" src={project.image} alt={project.title} />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="hero-footer">
        <span className="scroll-cue" ref={cueRef}>Scroll to explore</span>
        <span className="scroll-line" />
      </div>
    </section>
  );
}

import { useEffect, useRef, useState, useCallback } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { profile, education, licenses, activities, skills } from "../data/portfolioData";
import profileImg from "../assets/img/second/profile.png";
import "./SecondSection.css";

gsap.registerPlugin(ScrollTrigger);

/* Cross layout around a centered profile window — not a grid */
const LAYOUT = {
  profile:    { x: 360, y: 170 },
  education:  { x: 40,  y: 40  },
  license:    { x: 760, y: 60  },
  activities: { x: 60,  y: 480 },
  skills:     { x: 740, y: 460 },
};

function MacWindow({
  title,
  children,
  initialPos,
  zIndex,
  onFocus,
  animRef,
  wrapperClassName = "",
  windowClassName = "",
}) {
  const windowRef = useRef(null);
  const posRef = useRef({ x: 0, y: 0 });
  const startRef = useRef({ mx: 0, my: 0, ox: 0, oy: 0 });
  const dragging = useRef(false);

  const isMobile = () => window.innerWidth <= 768;

  const onPointerDown = useCallback(
    (e) => {
      if (isMobile()) return;
      e.preventDefault();
      onFocus();
      dragging.current = true;
      startRef.current = {
        mx: e.clientX,
        my: e.clientY,
        ox: posRef.current.x,
        oy: posRef.current.y,
      };
      document.body.style.cursor = "grabbing";
      document.body.style.userSelect = "none";
    },
    [onFocus]
  );

  useEffect(() => {
    const onMove = (e) => {
      if (!dragging.current || !windowRef.current) return;
      const dx = e.clientX - startRef.current.mx;
      const dy = e.clientY - startRef.current.my;
      posRef.current = { x: startRef.current.ox + dx, y: startRef.current.oy + dy };
      windowRef.current.style.transform = `translate(${posRef.current.x}px, ${posRef.current.y}px)`;
    };
    const onUp = () => {
      if (!dragging.current) return;
      dragging.current = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    /* Outer wrapper: GSAP entrance animation target */
    <div
      ref={animRef}
      className={`desktop-window ${wrapperClassName}`}
      style={{
        position: "absolute",
        left: initialPos.x,
        top: initialPos.y,
        zIndex,
      }}
    >
      {/* Inner window: drag transform */}
      <div
        ref={windowRef}
        className={`mac-window ${windowClassName}`}
        onClick={onFocus}
      >
        <div
          className="win-bar"
          onPointerDown={onPointerDown}
          style={{ cursor: "grab" }}
        >
          <span className="tl red" />
          <span className="tl yellow" />
          <span className="tl green" />
          <span className="win-title">{title}</span>
        </div>
        <div className="win-content">{children}</div>
      </div>
    </div>
  );
}

function ProfilePhoto() {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="profile-placeholder">
        {profile.name.split(" ").map((n) => n[0]).join("")}
      </div>
    );
  }

  return (
    <img
      className="profile-photo"
      src={profileImg}
      alt={profile.name}
      onError={() => setFailed(true)}
    />
  );
}

export default function SecondSection() {
  const sectionRef = useRef(null);
  const animRefs = useRef([]);
  const [zOrders, setZOrders] = useState([10, 10, 10, 10, 10]);

  const bringToFront = useCallback((idx) => {
    setZOrders((prev) => {
      const max = Math.max(...prev);
      if (prev[idx] === max) return prev;
      const next = [...prev];
      next[idx] = max + 1;
      return next;
    });
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          once: true,
        },
      });

      // 1. Profile window pops in first, center stage
      tl.fromTo(
        ".profile-window",
        { opacity: 0, scale: 0.65, y: 50 },
        { opacity: 1, scale: 1, y: 0, duration: 0.7, ease: "back.out(1.8)" }
      );

      // 2. The rest pop in around it, staggered
      tl.fromTo(
        ".about-window",
        { opacity: 0, scale: 0.65, y: 40 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.12,
          ease: "back.out(1.8)",
        },
        "-=0.2"
      );

      // 3. Skill bars fill once the Skills window has landed
      tl.fromTo(
        ".skill-fill",
        { width: "0%" },
        {
          width: (i) => `${skills[i].value}%`,
          duration: 0.9,
          stagger: 0.08,
          ease: "power3.out",
        },
        "-=0.1"
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const windows = [
    {
      key: "profile",
      title: "Profile.app",
      wrapperClassName: "profile-window",
      windowClassName: "mac-window-profile",
      pos: LAYOUT.profile,
      content: (
        <div className="win-profile-photo">
          <ProfilePhoto />
          <div className="profile-caption">
            <h3>{profile.name}</h3>
            <p className="role-tag">{profile.role}</p>
          </div>
        </div>
      ),
    },
    {
      key: "education",
      title: "Education.txt",
      wrapperClassName: "about-window",
      pos: LAYOUT.education,
      content: (
        <div className="win-list">
          {education.map((e, i) => (
            <div key={i} className="list-item">
              <div className="list-main">{e.school}</div>
              <div className="list-sub">{e.degree}</div>
              <div className="list-meta">{e.period}</div>
            </div>
          ))}
        </div>
      ),
    },
    {
      key: "license",
      title: "License.app",
      wrapperClassName: "about-window",
      pos: LAYOUT.license,
      content: (
        <div className="win-list">
          {licenses.map((l, i) => (
            <div key={i} className="list-item cert">
              <span className="cert-badge">✓</span>
              <div>
                <div className="list-main">{l.name}</div>
                <div className="list-meta">{l.date} · {l.issuer}</div>
              </div>
            </div>
          ))}
        </div>
      ),
    },
    {
      key: "activities",
      title: "Activities.md",
      wrapperClassName: "about-window",
      pos: LAYOUT.activities,
      content: (
        <div className="win-list">
          {activities.map((a, i) => (
            <div key={i} className="list-item">
              <div className="list-main">{a.company}</div>
              <div className="list-sub">{a.role}</div>
              <div className="list-meta">{a.period}</div>
              <div className="list-desc">{a.desc}</div>
            </div>
          ))}
        </div>
      ),
    },
    {
      key: "skills",
      title: "Skills.app",
      wrapperClassName: "about-window",
      pos: LAYOUT.skills,
      content: (
        <div className="win-skills">
          {skills.map((s, i) => (
            <div key={i} className="skill-row">
              <div className="skill-label">
                <span>{s.name}</span>
                <span className="skill-value">{s.value}%</span>
              </div>
              <div className="skill-track">
                <div className="skill-fill" />
              </div>
            </div>
          ))}
        </div>
      ),
    },
  ];

  return (
    <section className="second-section" ref={sectionRef}>
      <div className="section-label">About</div>
      <div className="windows-desktop">
        <div className="windows-cluster">
          {windows.map((w, i) => (
            <MacWindow
              key={w.key}
              title={w.title}
              initialPos={w.pos}
              zIndex={zOrders[i]}
              onFocus={() => bringToFront(i)}
              animRef={(el) => (animRefs.current[i] = el)}
              wrapperClassName={w.wrapperClassName}
              windowClassName={w.windowClassName}
            >
              {w.content}
            </MacWindow>
          ))}
        </div>
      </div>
    </section>
  );
}

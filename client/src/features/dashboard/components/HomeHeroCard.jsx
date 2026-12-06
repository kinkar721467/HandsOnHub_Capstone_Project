import { useRef } from "react";
import { Link } from "react-router-dom";
import { Icon, PATHS } from "../data/homeData";
import { useHubbyRobot } from "../hooks/useHubbyRobot";

export default function HomeHeroCard({
  dateLabel,
  greeting,
  displayName,
  message,
  fading,
  onTriggerMsg,
}) {
  const heroRef = useRef(null);
  const canvasRef = useRef(null);
  const cheerRef = useHubbyRobot(heroRef, canvasRef);

  return (
    <div className="card hero" ref={heroRef}>
      <div className="hero-left">
        <div className="hero-pill">
          <span className="hero-dot" />
          <span>{dateLabel}</span>
        </div>
        <h2>
          {greeting}, {displayName}
        </h2>
        <p className="hero-tag">Build skills. Ship projects. Crack interviews.</p>
        <div className="hero-btns">
          <Link to="/dashboard/courses" className="btn">
            <Icon>{PATHS.arr}</Icon>
            Explore Courses
          </Link>
          <Link to="/dashboard/interviews" className="btn-ghost">
            AI Interview
          </Link>
        </div>
      </div>

      <div
        className="cvw"
        onClick={() => {
          cheerRef.current?.();
          onTriggerMsg();
        }}
      >
        <div className="bub">
          <p className={fading ? "out" : ""}>{message}</p>
        </div>
        <canvas
          ref={canvasRef}
          aria-label="3D study avatar"
          role="img"
        />
      </div>
    </div>
  );
}

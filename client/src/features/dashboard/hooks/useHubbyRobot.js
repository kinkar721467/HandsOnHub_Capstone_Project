import { useEffect, useRef } from "react";
import { buildHubbyParts } from "../utils/hubbySceneParts";

const THREE_CDN =
  "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";

function loadThree() {
  if (window.THREE) return Promise.resolve(window.THREE);
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${THREE_CDN}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(window.THREE));
      existing.addEventListener("error", reject);
      return;
    }
    const s = document.createElement("script");
    s.src = THREE_CDN;
    s.async = true;
    s.onload = () => resolve(window.THREE);
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

export function useHubbyRobot(heroRef, canvasRef) {
  const cheerRef = useRef(null);

  useEffect(() => {
    let disposed = false;
    let renderer = null;
    let rafId = 0;
    let ro = null;
    let io = null;

    loadThree()
      .then((THREE) => {
        if (disposed || !THREE || !canvasRef.current || !heroRef.current) return;
        const cv = canvasRef.current;
        try {
          renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
        } catch {
          return;
        }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

        const S = new THREE.Scene();
        const Cm = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
        Cm.position.set(0, 1.1, 8.4);
        Cm.lookAt(0, 1.0, 0);

        S.add(new THREE.AmbientLight(0xffffff, 0.8));
        const dl = new THREE.DirectionalLight(0xffffff, 0.9);
        dl.position.set(3, 5, 6);
        S.add(dl);
        const p1 = new THREE.PointLight(0x8b7cf6, 1.4, 16);
        p1.position.set(-4, 1, 3);
        S.add(p1);
        const p2 = new THREE.PointLight(0x38bdf8, 0.9, 16);
        p2.position.set(4, 0, -2);
        S.add(p2);

        const { ch, head, eL, eR, aL, aR, tas, flame, sh, bd, stars } = buildHubbyParts(THREE, S);

        const size = () => {
          const w = cv.clientWidth;
          const h = cv.clientHeight;
          if (!w || !h) return;
          renderer.setSize(w, h, false);
          Cm.aspect = w / h;
          Cm.updateProjectionMatrix();
        };
        ro = new ResizeObserver(size);
        ro.observe(cv);
        size();

        let mx = 0, my = 0, jy = 0, jv = 0, wow = 0, t = 0;
        const heroEl = heroRef.current;
        heroEl.addEventListener("pointermove", (e) => {
          const b = heroEl.getBoundingClientRect();
          mx = ((e.clientX - b.left) / b.width) * 2 - 1;
          my = ((e.clientY - b.top) / b.height) * 2 - 1;
        });
        heroEl.addEventListener("pointerleave", () => { mx = 0; my = 0; });

        cheerRef.current = () => { if (jy === 0) jv = 0.22; wow = 1; };
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        const frame = () => {
          t += 0.016;
          const bob = Math.sin(t * 1.6) * 0.12;
          if (jv !== 0 || jy > 0) { jv -= 0.012; jy += jv; if (jy <= 0) { jy = 0; jv = 0; } }
          ch.position.y = bob + jy;
          ch.rotation.y = Math.sin(t * 0.5) * 0.15 + mx * 0.25;
          head.rotation.y += (mx * 0.5 - head.rotation.y) * 0.08;
          head.rotation.x += (my * 0.3 - head.rotation.x) * 0.08;
          aR.rotation.z = 2.5 + Math.sin(t * 6) * 0.35 + wow * Math.sin(t * 14) * 0.2;
          aL.rotation.z = -0.3 + Math.sin(t * 1.5) * 0.06;
          const bl = t % 3.2 > 3.06 ? 0.1 : 1;
          const ey = 1.35 * bl * (1 + wow * 0.3);
          eL.scale.set(1, ey, 0.5);
          eR.scale.set(1, ey, 0.5);
          eL.position.x = -0.26 + mx * 0.03;
          eR.position.x = 0.26 + mx * 0.03;
          wow *= 0.96;
          tas.rotation.z = Math.sin(t * 2) * 0.18;
          tas.rotation.x = Math.cos(t * 1.7) * 0.1;
          flame.scale.set(1, 0.9 + Math.sin(t * 22) * 0.15 + jy, 1);
          const k = 1 - (bob + jy) * 0.25;
          sh.scale.set(1.1 * k, 0.9 * k, 1);
          sh.material.opacity = 0.28 * k;
          bd.forEach((o, i) => {
            const a = o.a + t * 0.5;
            o.s.position.set(Math.cos(a) * o.r, o.y + Math.sin(t * 1.3 + i) * 0.15 + bob, Math.sin(a) * o.r * 0.5 + 0.3);
          });
          stars.rotation.z += 0.0004;
          renderer.render(S, Cm);
        };

        let vis = true, run = false;
        const loop = () => {
          if (disposed || !vis || still) { run = false; return; }
          frame();
          rafId = requestAnimationFrame(loop);
        };
        const kick = () => { if (!run && !still && vis && !disposed) { run = true; rafId = requestAnimationFrame(loop); } };
        io = new IntersectionObserver((e) => { vis = e[0].isIntersecting; kick(); });
        io.observe(cv);
        frame();
        kick();
      })
      .catch(() => {});

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      io?.disconnect();
      renderer?.dispose();
    };
  }, [heroRef, canvasRef]);

  return cheerRef;
}

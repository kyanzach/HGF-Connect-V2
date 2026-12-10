"use client";

import React, { useEffect, useRef, useState, useMemo, useCallback } from "react";
import * as THREE from "three";
import { useRouter } from "next/navigation";
import { StageSoundEngine } from "@/lib/raffleAudio";

interface RaffleParticipant {
  id: number;
  firstName: string;
  lastName: string;
  fullName: string;
  memberType: string;
  ageGroup: string;
  ministries: string[];
  ministriesText: string;
  profilePicture: string | null;
  attendanceDate: string;
}

interface AttendanceEventOption {
  id: number;
  title: string;
  eventDate: string;
  eventType: string;
  attendeeCount: number;
}

interface AttendanceSourceInfo {
  eventId: number | null;
  eventTitle: string;
  eventDate: string;
  todayISO: string;
  isDemoFallback: boolean;
}

interface WinnerRecord {
  id: number;
  participant: RaffleParticipant;
  prize: string;
  drawnAt: string;
}

function escapeCsvField(val: string): string {
  const s = String(val ?? "");
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

type PoolFilter = "all" | "Adult" | "Youth" | "Kids";
type StagePhase = "idle" | "spinning" | "suspense" | "revealed";

const DEFAULT_PRIZES = [
  "Statement T-Shirt",
  "Statement Cap",
  "Wireless Headphones",
  "Wireless Speaker w/ Mic",
  "Solar Work Light",
  "Hair Clipper Set",
  "USB Rechargeable Handheld Fan",
  "10000mAh Power Bank",
  "Character Lunch Bag",
  "Plush Bath Towel",
  "Umbrella",
];

function createNameCardTexture(name: string, accent: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext("2d")!;

  // Card background
  const grad = ctx.createLinearGradient(0, 0, 512, 160);
  grad.addColorStop(0, "rgba(10, 25, 47, 0.92)");
  grad.addColorStop(1, "rgba(14, 58, 82, 0.88)");
  ctx.fillStyle = grad;

  // Rounded rect
  const r = 24;
  ctx.beginPath();
  ctx.moveTo(r, 6);
  ctx.lineTo(506 - r, 6);
  ctx.quadraticCurveTo(506, 6, 506, 6 + r);
  ctx.lineTo(506, 154 - r);
  ctx.quadraticCurveTo(506, 154, 506 - r, 154);
  ctx.lineTo(r, 154);
  ctx.quadraticCurveTo(6, 154, 6, 154 - r);
  ctx.lineTo(6, 6 + r);
  ctx.quadraticCurveTo(6, 6, r, 6);
  ctx.closePath();
  ctx.fill();

  // Gold/Teal border
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Member name
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 34px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const display = name.length > 22 ? `${name.slice(0, 21)}…` : name;
  ctx.fillText(display, 256, 82);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export default function StageRaffle3D() {
  const router = useRouter();

  // Participants & attendance source state
  const [allParticipants, setAllParticipants] = useState<RaffleParticipant[]>([]);
  const [counts, setCounts] = useState({ all: 0, adult: 0, youth: 0, kids: 0 });
  const [eventOptions, setEventOptions] = useState<AttendanceEventOption[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>("auto");
  const [sourceInfo, setSourceInfo] = useState<AttendanceSourceInfo | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [poolFilter, setPoolFilter] = useState<PoolFilter>("all");
  const [wonIds, setWonIds] = useState<Set<number>>(new Set());
  const [skippedIds, setSkippedIds] = useState<Set<number>>(new Set());
  const [winnersHistory, setWinnersHistory] = useState<WinnerRecord[]>([]);

  // Stage & prize state
  const [phase, setPhase] = useState<StagePhase>("idle");
  const [selectedPrize, setSelectedPrize] = useState<string>(DEFAULT_PRIZES[0]);
  const [customPrize, setCustomPrize] = useState<string>("");
  const [tickerName, setTickerName] = useState<string>("");
  const [currentWinner, setCurrentWinner] = useState<RaffleParticipant | null>(null);
  const [winnersDrawerOpen, setWinnersDrawerOpen] = useState(false);
  const [prizePickerOpen, setPrizePickerOpen] = useState(false);
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetPassword, setResetPassword] = useState("");
  const [resetPasswordError, setResetPasswordError] = useState("");
  const [copiedList, setCopiedList] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Audio state
  const soundRef = useRef<StageSoundEngine | null>(null);
  const [christmasMusicOn, setChristmasMusicOn] = useState(false);
  const christmasMusicOnRef = useRef(false);
  christmasMusicOnRef.current = christmasMusicOn;
  const [muted, setMuted] = useState(false);
  const [customTrackName, setCustomTrackName] = useState<string | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);

  // Restore saved raffle winners/state from localStorage so refreshes never lose progress
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("hgf_stage_raffle_state_v1");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.wonIds)) setWonIds(new Set(parsed.wonIds));
        if (Array.isArray(parsed.skippedIds)) setSkippedIds(new Set(parsed.skippedIds));
        if (Array.isArray(parsed.winnersHistory)) setWinnersHistory(parsed.winnersHistory);
      }
    } catch {}
  }, []);

  // Persist raffle state whenever winners change
  useEffect(() => {
    try {
      window.localStorage.setItem(
        "hgf_stage_raffle_state_v1",
        JSON.stringify({
          wonIds: Array.from(wonIds),
          skippedIds: Array.from(skippedIds),
          winnersHistory,
        })
      );
    } catch {}
  }, [wonIds, skippedIds, winnersHistory]);

  // Three.js refs
  const mountRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const phaseRef = useRef<StagePhase>("idle");
  phaseRef.current = phase;
  const triggerConfettiRef = useRef<(() => void) | null>(null);
  const spinTimersRef = useRef<number[]>([]);

  // Initialize sound engine
  useEffect(() => {
    soundRef.current = new StageSoundEngine();
    return () => {
      soundRef.current?.dispose();
    };
  }, []);

  // Load present attendees from Attendance API (auto: Today if check-ins exist, else latest Sunday for demo)
  const fetchAttendees = useCallback(
    async (eventIdChoice: string, silent = false) => {
      if (!silent) setSyncing(true);
      try {
        const url =
          eventIdChoice && eventIdChoice !== "auto"
            ? `/api/raffle/participants?eventId=${encodeURIComponent(eventIdChoice)}`
            : "/api/raffle/participants";
        const res = await fetch(url, { cache: "no-store" });
        const data = await res.json();
        if (data?.success && Array.isArray(data.participants)) {
          setAllParticipants(data.participants);
          if (data.counts) setCounts(data.counts);
          if (Array.isArray(data.events)) setEventOptions(data.events);
          if (data.source) setSourceInfo(data.source);
          setLoadError("");
        } else {
          setLoadError(data?.error || "Failed to load attendance list.");
        }
      } catch {
        setLoadError("Network error loading attendance list.");
      } finally {
        setLoading(false);
        setSyncing(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchAttendees(selectedEventId, false);
  }, [selectedEventId, fetchAttendees]);

  // Live background sync every 20s while idle so newly checked-in Sunday attendees join automatically
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (phaseRef.current === "idle" && typeof document !== "undefined" && document.visibilityState === "visible") {
        fetchAttendees(selectedEventId, true);
      }
    }, 20000);
    return () => window.clearInterval(timer);
  }, [selectedEventId, fetchAttendees]);

  // Eligible participants based on filter + not already won/skipped
  const eligibleParticipants = useMemo(() => {
    return allParticipants.filter((p) => {
      if (wonIds.has(p.id) || skippedIds.has(p.id)) return false;
      if (poolFilter === "all") return true;
      return p.ageGroup === poolFilter;
    });
  }, [allParticipants, wonIds, skippedIds, poolFilter]);

  const activePrizeLabel = customPrize.trim() || selectedPrize;

  const categoryDisplayLabel =
    poolFilter === "Adult"
      ? "Adults Only"
      : poolFilter === "Youth"
        ? "Youth Only"
        : poolFilter === "Kids"
          ? "Kids Only"
          : "All Present Attendees";

  const cycleCategory = useCallback(() => {
    if (phase === "spinning" || phase === "suspense") return;
    const order: PoolFilter[] = ["all", "Adult", "Youth", "Kids"];
    setPoolFilter((prev) => order[(order.indexOf(prev) + 1) % order.length]);
  }, [phase]);

  // Build / rebuild Three.js 3D Stage Scene
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050d1a, 0.022);

    const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 200);
    camera.position.set(0, 1.2, 22);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Stage lighting (Gold + HGF Teal — zero purple)
    const ambient = new THREE.AmbientLight(0x94d2e8, 0.9);
    scene.add(ambient);

    const goldLight = new THREE.PointLight(0xfbbf24, 3.8, 70);
    goldLight.position.set(12, 10, 14);
    scene.add(goldLight);

    const tealLight = new THREE.PointLight(0x4eb1cb, 3.4, 70);
    tealLight.position.set(-12, -6, 12);
    scene.add(tealLight);

    // Twin counter-rotating 3D halo rings (Championship Gold + HGF Teal)
    const outerRingGeo = new THREE.TorusGeometry(11.5, 0.09, 16, 120);
    const outerRingMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.7,
      metalness: 0.85,
      roughness: 0.2,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.x = Math.PI / 2.6;
    scene.add(outerRing);

    const innerRingGeo = new THREE.TorusGeometry(8.8, 0.06, 16, 100);
    const innerRingMat = new THREE.MeshStandardMaterial({
      color: 0x4eb1cb,
      emissive: 0x0891b2,
      emissiveIntensity: 0.85,
      metalness: 0.7,
      roughness: 0.2,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.x = -Math.PI / 3;
    scene.add(innerRing);

    // 3D Carousel of glowing active member name cards
    const carouselGroup = new THREE.Group();
    scene.add(carouselGroup);

    const samplePool = eligibleParticipants.length > 0 ? eligibleParticipants : allParticipants;
    const cardCount = Math.min(32, Math.max(12, samplePool.length));
    const cardMeshes: THREE.Mesh[] = [];
    const createdTextures: THREE.Texture[] = [];

    for (let i = 0; i < cardCount; i++) {
      const person = samplePool.length > 0 ? samplePool[i % samplePool.length] : null;
      const label = person ? person.fullName : "HGF Church";
      const accent = i % 2 === 0 ? "#fbbf24" : "#4EB1CB";
      const tex = createNameCardTexture(label, accent);
      createdTextures.push(tex);

      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
      });
      const geo = new THREE.PlaneGeometry(3.4, 1.06);
      const mesh = new THREE.Mesh(geo, mat);

      // Arrange in a grand 3-tier cylindrical stage drum
      const tier = (i % 3) - 1; // -1, 0, +1
      const angle = (i / cardCount) * Math.PI * 2;
      const radius = 10.6;
      mesh.position.set(Math.cos(angle) * radius, tier * 2.55, Math.sin(angle) * radius);
      mesh.lookAt(0, tier * 2.55, 0);
      mesh.rotateY(Math.PI);

      carouselGroup.add(mesh);
      cardMeshes.push(mesh);
    }

    // Floating golden & teal starlight dust field
    const starCount = 450;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const palette = [
      new THREE.Color(0xfbbf24),
      new THREE.Color(0x4eb1cb),
      new THREE.Color(0xfef08a),
      new THREE.Color(0xe0f2fe),
    ];
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 60;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 36;
      starPositions[i * 3 + 2] = (Math.random() - 0.5) * 50;
      const c = palette[i % palette.length];
      starColors[i * 3] = c.r;
      starColors[i * 3 + 1] = c.g;
      starColors[i * 3 + 2] = c.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.22,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // 3D Confetti Burst System (activated on winner reveal)
    const confettiCount = 550;
    const confettiPositions = new Float32Array(confettiCount * 3);
    const confettiColors = new Float32Array(confettiCount * 3);
    const confettiVel: Array<{ vx: number; vy: number; vz: number }> = [];

    for (let i = 0; i < confettiCount; i++) {
      confettiPositions[i * 3] = 0;
      confettiPositions[i * 3 + 1] = -999;
      confettiPositions[i * 3 + 2] = 0;
      const c = palette[i % palette.length];
      confettiColors[i * 3] = c.r;
      confettiColors[i * 3 + 1] = c.g;
      confettiColors[i * 3 + 2] = c.b;
      confettiVel.push({ vx: 0, vy: 0, vz: 0 });
    }

    const confettiGeo = new THREE.BufferGeometry();
    confettiGeo.setAttribute("position", new THREE.BufferAttribute(confettiPositions, 3));
    confettiGeo.setAttribute("color", new THREE.BufferAttribute(confettiColors, 3));
    const confettiMat = new THREE.PointsMaterial({
      size: 0.36,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
    });
    const confettiPoints = new THREE.Points(confettiGeo, confettiMat);
    scene.add(confettiPoints);

    let confettiActive = false;
    triggerConfettiRef.current = () => {
      confettiActive = true;
      const posAttr = confettiGeo.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < confettiCount; i++) {
        posAttr.setXYZ(i, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2, 4);
        const theta = Math.random() * Math.PI * 2;
        const speed = 0.16 + Math.random() * 0.45;
        confettiVel[i] = {
          vx: Math.cos(theta) * speed,
          vy: 0.12 + Math.random() * 0.42,
          vz: (Math.random() - 0.3) * 0.38,
        };
      }
      posAttr.needsUpdate = true;
    };

    let spinSpeed = 0.0045;
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      const currentPhase = phaseRef.current;

      // Target spin speed & camera depth by phase
      const targetSpeed =
        currentPhase === "spinning"
          ? 0.088
          : currentPhase === "suspense"
            ? 0.006
            : currentPhase === "revealed"
              ? 0.0025
              : 0.0045;

      spinSpeed += (targetSpeed - spinSpeed) * 0.05;
      carouselGroup.rotation.y += spinSpeed;
      carouselGroup.position.y = Math.sin(elapsed * 0.8) * 0.35;

      outerRing.rotation.z += spinSpeed * 0.9;
      innerRing.rotation.z -= spinSpeed * 1.3;
      stars.rotation.y += 0.0008;

      const targetCamZ =
        currentPhase === "spinning" ? 16.5 : currentPhase === "revealed" ? 25 : 21.5;
      camera.position.z += (targetCamZ - camera.position.z) * 0.04;
      camera.lookAt(0, 0, 0);

      // Update confetti physics
      if (confettiActive) {
        const posAttr = confettiGeo.getAttribute("position") as THREE.BufferAttribute;
        for (let i = 0; i < confettiCount; i++) {
          const v = confettiVel[i];
          const x = posAttr.getX(i) + v.vx;
          const y = posAttr.getY(i) + v.vy;
          const z = posAttr.getZ(i) + v.vz;
          v.vy -= 0.0065; // gentle gravity
          v.vx *= 0.992;
          v.vz *= 0.992;
          posAttr.setXYZ(i, x, y, z);
        }
        posAttr.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      createdTextures.forEach((t) => t.dispose());
      cardMeshes.forEach((m) => {
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
      });
      outerRingGeo.dispose();
      outerRingMat.dispose();
      innerRingGeo.dispose();
      innerRingMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      confettiGeo.dispose();
      confettiMat.dispose();
      renderer.dispose();
    };
  }, [allParticipants, eligibleParticipants.length]);

  const clearSpinTimers = () => {
    spinTimersRef.current.forEach((id) => window.clearTimeout(id));
    spinTimersRef.current = [];
  };

  // Start a thrilling 7.5-second draw!
  const handleStartDraw = useCallback(() => {
    if (phase === "spinning" || phase === "suspense") return;
    if (eligibleParticipants.length === 0) return;

    clearSpinTimers();

    // Cryptographically fair random pick
    const randomBuffer = new Uint32Array(1);
    window.crypto.getRandomValues(randomBuffer);
    const chosen = eligibleParticipants[randomBuffer[0] % eligibleParticipants.length];

    setCurrentWinner(null);
    setPhase("spinning");
    // Auto-pause Christmas music while spinning so the drum roll hits cleanly
    if (christmasMusicOnRef.current) {
      soundRef.current?.pauseChristmasMusic();
    }
    soundRef.current?.playDrumRoll(7200);

    // Schedule decelerating spotlight name ticker over 6.75s, then 0.45s breathless suspense pause!
    const totalTickMs = 6750;
    let elapsed = 0;
    let step = 0;

    while (elapsed < totalTickMs) {
      const progress = elapsed / totalTickMs;
      // Fast flashes at start (55ms) slowing dramatically at end (420ms)
      const delay = Math.round(55 + Math.pow(progress, 2.7) * 380);
      const t = elapsed;
      const isLate = progress > 0.72;
      const pick = eligibleParticipants[Math.floor(Math.random() * eligibleParticipants.length)];

      const id = window.setTimeout(() => {
        setTickerName(pick.fullName);
        if (isLate) {
          soundRef.current?.playTick(700 + progress * 350, 0.16);
        }
      }, t);
      spinTimersRef.current.push(id);

      elapsed += delay;
      step++;
      if (step > 200) break;
    }

    // Breathless silence moment right before reveal
    const suspenseId = window.setTimeout(() => {
      setPhase("suspense");
      setTickerName("...");
    }, 6800);
    spinTimersRef.current.push(suspenseId);

    // GRAND REVEAL!
    const revealId = window.setTimeout(() => {
      setCurrentWinner(chosen);
      setTickerName(chosen.fullName);
      setPhase("revealed");
      soundRef.current?.playWinnerFanfare();
      triggerConfettiRef.current?.();
    }, 7300);
    spinTimersRef.current.push(revealId);

    // Auto-resume Christmas music right after the winner fanfare finishes (~2.1s) so there's zero dull moment!
    const resumeMusicId = window.setTimeout(() => {
      if (christmasMusicOnRef.current) {
        soundRef.current?.resumeChristmasMusic();
      }
    }, 9400);
    spinTimersRef.current.push(resumeMusicId);
  }, [phase, eligibleParticipants]);

  const handleConfirmWinner = useCallback(() => {
    if (!currentWinner) return;
    setWonIds((prev) => new Set(prev).add(currentWinner.id));
    setWinnersHistory((prev) => [
      {
        id: Date.now(),
        participant: currentWinner,
        prize: activePrizeLabel,
        drawnAt: new Date().toLocaleTimeString("en-PH", { hour: "numeric", minute: "2-digit", hour12: true }),
      },
      ...prev,
    ]);
    setCurrentWinner(null);
    setPhase("idle");
  }, [currentWinner, activePrizeLabel]);

  const handleRedrawNotPresent = useCallback(() => {
    if (!currentWinner) return;
    setSkippedIds((prev) => new Set(prev).add(currentWinner.id));
    setCurrentWinner(null);
    setPhase("idle");
  }, [currentWinner]);

  const toggleChristmasMusic = useCallback(() => {
    if (!soundRef.current) return;
    if (christmasMusicOn) {
      soundRef.current.stopChristmasMusic();
      setChristmasMusicOn(false);
    } else {
      soundRef.current.startChristmasMusic();
      setChristmasMusicOn(true);
    }
  }, [christmasMusicOn]);

  const toggleMute = useCallback(() => {
    const next = !muted;
    setMuted(next);
    soundRef.current?.setMuted(next);
  }, [muted]);

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current || document.documentElement;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // Keyboard shortcuts for silent stage operation:
  // Space = Draw, Enter = Confirm Winner, S = Skip (Not Present),
  // C = Cycle Category, P = Toggle Prizes, W = Winners Drawer,
  // B = Christmas Music, M = Mute, F = Fullscreen, Esc = Close Popovers
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const key = e.key.toLowerCase();
      if (e.code === "Space") {
        e.preventDefault();
        if (phase === "idle" && !prizePickerOpen && !resetModalOpen && !shortcutsModalOpen) handleStartDraw();
      } else if (e.code === "Enter" && phase === "revealed") {
        e.preventDefault();
        handleConfirmWinner();
      } else if (key === "s" && phase === "revealed") {
        e.preventDefault();
        handleRedrawNotPresent();
      } else if (key === "c") {
        e.preventDefault();
        cycleCategory();
      } else if (key === "p") {
        e.preventDefault();
        if (phase !== "spinning" && phase !== "suspense") {
          setPrizePickerOpen((o) => !o);
        }
      } else if (key === "w") {
        e.preventDefault();
        setWinnersDrawerOpen((o) => !o);
      } else if (key === "?" || key === "h") {
        e.preventDefault();
        setShortcutsModalOpen((o) => !o);
      } else if (e.code === "Escape") {
        setPrizePickerOpen(false);
        setWinnersDrawerOpen(false);
        setResetModalOpen(false);
        setShortcutsModalOpen(false);
      } else if (key === "f") {
        toggleFullscreen();
      } else if (key === "m") {
        toggleMute();
      } else if (key === "b") {
        toggleChristmasMusic();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    phase,
    prizePickerOpen,
    resetModalOpen,
    shortcutsModalOpen,
    handleStartDraw,
    handleConfirmWinner,
    handleRedrawNotPresent,
    cycleCategory,
    toggleFullscreen,
    toggleMute,
    toggleChristmasMusic,
  ]);

  const handleLoadCustomAudio = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !soundRef.current) return;
    const name = soundRef.current.loadCustomTrack(file);
    setCustomTrackName(name);
    if (christmasMusicOn) {
      soundRef.current.stopChristmasMusic();
      soundRef.current.startChristmasMusic();
    }
  };

  const handlePasswordResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (resetPassword.trim() !== "Godisgood") {
      setResetPasswordError("Incorrect password. Please try again.");
      return;
    }
    setWonIds(new Set());
    setSkippedIds(new Set());
    setWinnersHistory([]);
    setCurrentWinner(null);
    setPhase("idle");
    setResetPassword("");
    setResetPasswordError("");
    setResetModalOpen(false);
    setWinnersDrawerOpen(false);
    try {
      window.localStorage.removeItem("hgf_stage_raffle_state_v1");
    } catch {}
  };

  const handleCopyWinnersList = () => {
    const text = winnersHistory
      .slice()
      .reverse()
      .map(
        (w, i) =>
          `${i + 1}. ${w.participant.fullName} (${w.participant.memberType || "Member"} · ${w.participant.ageGroup}${
            w.participant.ministriesText && w.participant.ministriesText !== "None"
              ? ` · ${w.participant.ministriesText}`
              : ""
          }) — ${w.prize} (${w.drawnAt})`
      )
      .join("\n");
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedList(true);
      window.setTimeout(() => setCopiedList(false), 2000);
    });
  };

  const handleExportAttendeesCsv = () => {
    const winnerByMemberId = new Map<number, WinnerRecord>();
    winnersHistory.forEach((w) => winnerByMemberId.set(w.participant.id, w));

    const header = [
      "Full Name",
      "Type",
      "Age Group",
      "Ministry",
      "Event",
      "Attendance Date",
      "Raffle Status",
      "Prize Won",
    ];

    const rows = allParticipants.map((p) => {
      const win = winnerByMemberId.get(p.id);
      const status = win ? "Won" : skippedIds.has(p.id) ? "Skipped" : "Eligible";
      return [
        p.fullName,
        p.memberType || "Family Member",
        p.ageGroup || "Adult",
        p.ministriesText || "None",
        sourceInfo?.eventTitle || "Sunday Service",
        p.attendanceDate || sourceInfo?.eventDate || "",
        status,
        win ? win.prize : "",
      ].map(escapeCsvField);
    });

    const csv = "\uFEFF" + [header.map(escapeCsvField).join(","), ...rows.map((r) => r.join(","))].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `hgf-raffle-attendees-${sourceInfo?.eventDate || "list"}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportWinnersCsv = () => {
    const header = ["#", "Full Name", "Type", "Age Group", "Ministry", "Prize Won", "Time Drawn"];
    const rows = winnersHistory
      .slice()
      .reverse()
      .map((w, idx) =>
        [
          String(idx + 1),
          w.participant.fullName,
          w.participant.memberType || "Family Member",
          w.participant.ageGroup || "Adult",
          w.participant.ministriesText || "None",
          w.prize,
          w.drawnAt,
        ].map(escapeCsvField)
      );
    const csv = "\uFEFF" + [header.map(escapeCsvField).join(","), ...rows.map((r) => r.join(","))].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `hgf-raffle-winners-${sourceInfo?.eventDate || "list"}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      ref={containerRef}
      style={{
        position: "relative",
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
        background: "radial-gradient(circle at 50% 42%, #0e2a47 0%, #071426 55%, #030812 100%)",
        color: "#ffffff",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        userSelect: "none",
      }}
    >
      {/* Full-Screen Three.js 3D Stage Canvas */}
      <div
        ref={mountRef}
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 1,
        }}
      />

      {/* Top Operator Bar (hidden in Fullscreen for pure broadcast stage look) */}
      {!isFullscreen && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            zIndex: 20,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            padding: "14px 20px",
            background: "linear-gradient(180deg, rgba(3,8,18,0.88) 0%, rgba(3,8,18,0) 100%)",
            opacity: phase === "spinning" || phase === "suspense" ? 0.35 : 1,
            transition: "opacity 0.35s ease",
            flexWrap: "wrap",
          }}
        >
          {/* Left: Back + Title + Attendance Event Selector */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => router.push("/")}
              style={{
                background: "rgba(255,255,255,0.1)",
                color: "#e2e8f0",
                border: "1px solid rgba(255,255,255,0.18)",
                borderRadius: "10px",
                padding: "7px 12px",
                fontSize: "0.78rem",
                fontWeight: 700,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              ← Home
            </button>
            <div>
              <div style={{ fontSize: "0.7rem", fontWeight: 800, color: "#fbbf24", letterSpacing: "0.12em", textTransform: "uppercase" }}>
                HGF Thanksgiving Party Special
                {sourceInfo?.isDemoFallback ? " · Demo (Prev Sunday)" : " · Live Attendance"}
              </div>
              <div style={{ fontSize: "1rem", fontWeight: 800, color: "#ffffff" }}>
                Thanksgiving Raffle · {eligibleParticipants.length} Present Eligible
              </div>
            </div>

            {/* Attendance Date/Event Picker */}
            {eventOptions.length > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <select
                  value={selectedEventId === "auto" ? String(sourceInfo?.eventId || "auto") : selectedEventId}
                  disabled={phase === "spinning" || phase === "suspense"}
                  onChange={(e) => setSelectedEventId(e.target.value)}
                  aria-label="Select Attendance Event"
                  style={{
                    background: "rgba(15, 23, 42, 0.85)",
                    color: "#e2e8f0",
                    border: "1px solid rgba(78, 177, 203, 0.45)",
                    borderRadius: "9px",
                    padding: "6px 10px",
                    fontSize: "0.76rem",
                    fontWeight: 700,
                    outline: "none",
                    maxWidth: "240px",
                  }}
                >
                  {eventOptions.map((ev) => (
                    <option key={ev.id} value={String(ev.id)} style={{ background: "#0b192c", color: "#ffffff" }}>
                      {ev.eventDate} · {ev.title.slice(0, 26)} ({ev.attendeeCount})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => fetchAttendees(selectedEventId, false)}
                  disabled={syncing || phase === "spinning" || phase === "suspense"}
                  style={{
                    background: "rgba(78, 177, 203, 0.18)",
                    color: "#a5f3fc",
                    border: "1px solid rgba(78, 177, 203, 0.4)",
                    borderRadius: "9px",
                    padding: "6px 10px",
                    fontSize: "0.74rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  {syncing ? "Syncing..." : "Sync"}
                </button>
              </div>
            )}
          </div>

          {/* Right: Prizes + Pool Filter + Audio + Winners + Fullscreen */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            {/* Prizes Button */}
            <button
              type="button"
              disabled={phase === "spinning" || phase === "suspense"}
              onClick={() => setPrizePickerOpen((o) => !o)}
              style={{
                background: prizePickerOpen ? "#fbbf24" : "rgba(251, 191, 36, 0.18)",
                color: prizePickerOpen ? "#09111f" : "#fde68a",
                border: "1px solid rgba(251, 191, 36, 0.5)",
                borderRadius: "10px",
                padding: "7px 13px",
                fontSize: "0.76rem",
                fontWeight: 800,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              Prizes (P)
            </button>

            {/* Active Pool Filter */}
            <div
              style={{
                display: "flex",
                background: "rgba(15, 23, 42, 0.72)",
                border: "1px solid rgba(255,255,255,0.16)",
                borderRadius: "10px",
                padding: "3px",
                gap: "3px",
              }}
            >
              {(
                [
                  { id: "all", label: `All (${counts.all})` },
                  { id: "Adult", label: `Adults (${counts.adult})` },
                  { id: "Youth", label: `Youth (${counts.youth})` },
                  { id: "Kids", label: `Kids (${counts.kids})` },
                ] as { id: PoolFilter; label: string }[]
              ).map((f) => {
                const active = poolFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    disabled={phase === "spinning" || phase === "suspense"}
                    onClick={() => setPoolFilter(f.id)}
                    style={{
                      background: active ? "#4EB1CB" : "transparent",
                      color: active ? "#03131f" : "#cbd5e1",
                      border: "none",
                      borderRadius: "7px",
                      padding: "5px 10px",
                      fontSize: "0.74rem",
                      fontWeight: 800,
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>

            {/* Christmas Music Toggle */}
            <button
              type="button"
              onClick={toggleChristmasMusic}
              style={{
                background: christmasMusicOn ? "rgba(251, 191, 36, 0.25)" : "rgba(255,255,255,0.1)",
                color: christmasMusicOn ? "#fde68a" : "#e2e8f0",
                border: christmasMusicOn ? "1px solid #fbbf24" : "1px solid rgba(255,255,255,0.18)",
                borderRadius: "10px",
                padding: "7px 12px",
                fontSize: "0.76rem",
                fontWeight: 700,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              {christmasMusicOn ? "Christmas Music: ON" : "Christmas Music: OFF"}
            </button>

            {/* Optional Custom MP3 Loader */}
            <input
              ref={audioInputRef}
              type="file"
              accept="audio/mpeg,audio/mp3,audio/wav,audio/*"
              onChange={handleLoadCustomAudio}
              style={{ display: "none" }}
            />
            <button
              type="button"
              onClick={() => audioInputRef.current?.click()}
              title={customTrackName ? `Loaded: ${customTrackName}` : "Load custom stage MP3"}
              style={{
                background: customTrackName ? "rgba(78, 177, 203, 0.25)" : "rgba(255,255,255,0.1)",
                color: customTrackName ? "#a5f3fc" : "#e2e8f0",
                border: "1px solid rgba(255,255,255,0.18)",
                borderRadius: "10px",
                padding: "7px 12px",
                fontSize: "0.76rem",
                fontWeight: 700,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              {customTrackName ? "Custom Audio Loaded" : "Load MP3"}
            </button>

            <button
              type="button"
              onClick={toggleMute}
              style={{
                background: muted ? "rgba(239, 68, 68, 0.25)" : "rgba(255,255,255,0.1)",
                color: muted ? "#fca5a5" : "#e2e8f0",
                border: "1px solid rgba(255,255,255,0.18)",
                borderRadius: "10px",
                padding: "7px 12px",
                fontSize: "0.76rem",
                fontWeight: 700,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              {muted ? "Muted" : "Sound ON"}
            </button>

            <button
              type="button"
              onClick={handleExportAttendeesCsv}
              disabled={allParticipants.length === 0}
              style={{
                background: "rgba(16, 185, 129, 0.18)",
                color: "#6ee7b7",
                border: "1px solid rgba(16, 185, 129, 0.42)",
                borderRadius: "10px",
                padding: "7px 12px",
                fontSize: "0.76rem",
                fontWeight: 800,
                cursor: allParticipants.length === 0 ? "not-allowed" : "pointer",
                opacity: allParticipants.length === 0 ? 0.5 : 1,
                whiteSpace: "nowrap",
              }}
            >
              Export CSV
            </button>

            <button
              type="button"
              onClick={() => setWinnersDrawerOpen(true)}
              style={{
                background: "rgba(255,255,255,0.1)",
                color: "#fde68a",
                border: "1px solid rgba(251, 191, 36, 0.35)",
                borderRadius: "10px",
                padding: "7px 12px",
                fontSize: "0.76rem",
                fontWeight: 800,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              Winners ({winnersHistory.length})
            </button>

            <button
              type="button"
              onClick={() => setShortcutsModalOpen(true)}
              style={{
                background: "rgba(255,255,255,0.1)",
                color: "#e2e8f0",
                border: "1px solid rgba(255,255,255,0.18)",
                borderRadius: "10px",
                padding: "7px 12px",
                fontSize: "0.76rem",
                fontWeight: 700,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              Shortcuts (?)
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              style={{
                background: "#4EB1CB",
                color: "#03131f",
                border: "none",
                borderRadius: "10px",
                padding: "7px 13px",
                fontSize: "0.76rem",
                fontWeight: 800,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              Fullscreen
            </button>
          </div>
        </div>
      )}

      {/* Clean Broadcast Centered Header (ONLY shown in Fullscreen Mode) */}
      {isFullscreen && (
        <div
          style={{
            position: "absolute",
            top: "26px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 18,
            textAlign: "center",
            pointerEvents: "none",
            width: "min(900px, 92vw)",
          }}
        >
          <div
            style={{
              fontSize: "clamp(0.85rem, 1.3vw, 1.1rem)",
              fontWeight: 800,
              color: "#fbbf24",
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              marginBottom: "6px",
              textShadow: "0 2px 12px rgba(0,0,0,0.65)",
            }}
          >
            HGF Thanksgiving Party Special
          </div>
          <div
            style={{
              fontSize: "clamp(2.2rem, 4.4vw, 3.8rem)",
              fontWeight: 900,
              color: "#ffffff",
              letterSpacing: "0.02em",
              lineHeight: 1.08,
              textShadow: "0 6px 28px rgba(0,0,0,0.7)",
            }}
          >
            Thanksgiving Raffle
          </div>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "10px",
              marginTop: "10px",
              padding: "5px 18px",
              borderRadius: "999px",
              background: "rgba(6, 17, 34, 0.65)",
              border: "1px solid rgba(78, 177, 203, 0.45)",
              fontSize: "clamp(0.9rem, 1.35vw, 1.12rem)",
              fontWeight: 800,
              color: "#a5f3fc",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            <span>{categoryDisplayLabel}</span>
            <span style={{ opacity: 0.5 }}>·</span>
            <span style={{ color: "#e2e8f0", fontWeight: 700 }}>{eligibleParticipants.length} Eligible</span>
          </div>
        </div>
      )}

      {/* Top Prize Picker Bar (Above Stage — auto-hides once a prize is selected) */}
      {prizePickerOpen && phase !== "spinning" && phase !== "suspense" && (
        <div
          style={{
            position: "absolute",
            top: "68px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 30,
            width: "min(960px, 94vw)",
            background: "rgba(6, 17, 34, 0.96)",
            border: "1.5px solid rgba(251, 191, 36, 0.55)",
            borderRadius: "18px",
            padding: "14px 16px",
            boxShadow: "0 18px 50px rgba(0, 0, 0, 0.65)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
            <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "#fde68a", letterSpacing: "0.08em", textTransform: "uppercase" }}>
              Select Prize to Draw
            </span>
            <button
              type="button"
              onClick={() => setPrizePickerOpen(false)}
              style={{
                background: "rgba(255,255,255,0.1)",
                color: "#e2e8f0",
                border: "none",
                borderRadius: "8px",
                padding: "4px 10px",
                fontSize: "0.76rem",
                fontWeight: 700,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              Close
            </button>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "12px" }}>
            {DEFAULT_PRIZES.map((prize) => {
              const active = !customPrize.trim() && selectedPrize === prize;
              return (
                <button
                  key={prize}
                  type="button"
                  onClick={() => {
                    setCustomPrize("");
                    setSelectedPrize(prize);
                    setPrizePickerOpen(false);
                  }}
                  style={{
                    background: active ? "#fbbf24" : "rgba(15, 23, 42, 0.85)",
                    color: active ? "#09111f" : "#e2e8f0",
                    border: active ? "1px solid #fef08a" : "1px solid rgba(255,255,255,0.18)",
                    borderRadius: "999px",
                    padding: "7px 14px",
                    fontSize: "0.8rem",
                    fontWeight: 800,
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  {prize}
                </button>
              );
            })}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (customPrize.trim()) {
                setPrizePickerOpen(false);
              }
            }}
            style={{ display: "flex", gap: "8px" }}
          >
            <input
              type="text"
              value={customPrize}
              onChange={(e) => setCustomPrize(e.target.value)}
              placeholder="Or type a custom prize and press Enter..."
              style={{
                flex: 1,
                background: "rgba(15, 23, 42, 0.9)",
                color: "#ffffff",
                border: "1px solid rgba(78, 177, 203, 0.55)",
                borderRadius: "10px",
                padding: "8px 14px",
                fontSize: "0.84rem",
                outline: "none",
              }}
            />
            <button
              type="submit"
              disabled={!customPrize.trim()}
              style={{
                background: "#4EB1CB",
                color: "#03131f",
                border: "none",
                borderRadius: "10px",
                padding: "8px 16px",
                fontSize: "0.82rem",
                fontWeight: 800,
                cursor: customPrize.trim() ? "pointer" : "not-allowed",
                opacity: customPrize.trim() ? 1 : 0.5,
                whiteSpace: "nowrap",
              }}
            >
              Set Prize
            </button>
          </form>
        </div>
      )}

      {/* Center Stage Focus Area */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "88px 24px 48px",
          pointerEvents: "none",
        }}
      >
        {/* Active Prize Pill (clean broadcast look — no Change badge) */}
        <div
          style={{
            background: "rgba(6, 17, 34, 0.82)",
            border: "1.5px solid rgba(251, 191, 36, 0.65)",
            borderRadius: "999px",
            padding: isFullscreen ? "12px 30px" : "9px 24px",
            marginBottom: "22px",
            marginTop: isFullscreen ? "96px" : "0px",
            boxShadow: "0 0 34px rgba(251, 191, 36, 0.25)",
            textAlign: "center",
            display: "inline-flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <span style={{ fontSize: isFullscreen ? "0.9rem" : "0.76rem", fontWeight: 800, color: "#94a3b8", letterSpacing: "0.14em" }}>
            NOW DRAWING FOR
          </span>
          <span style={{ fontSize: isFullscreen ? "1.45rem" : "1.15rem", fontWeight: 900, color: "#fde68a", letterSpacing: "0.03em" }}>
            {activePrizeLabel}
          </span>
        </div>

        {/* Loading / Error */}
        {loading ? (
          <div style={{ fontSize: "1.2rem", fontWeight: 700, color: "#94d2e8" }}>
            Loading active church members...
          </div>
        ) : loadError ? (
          <div style={{ fontSize: "1rem", fontWeight: 700, color: "#fca5a5" }}>{loadError}</div>
        ) : phase === "idle" ? (
          !isFullscreen ? (
            <div style={{ textAlign: "center", pointerEvents: "auto" }}>
              <button
                type="button"
                onClick={handleStartDraw}
                disabled={eligibleParticipants.length === 0}
                style={{
                  background: "linear-gradient(135deg, #f59e0b 0%, #fbbf24 50%, #d97706 100%)",
                  color: "#09111f",
                  border: "2px solid #fef08a",
                  borderRadius: "999px",
                  padding: "18px 46px",
                  fontSize: "1.35rem",
                  fontWeight: 900,
                  letterSpacing: "0.06em",
                  cursor: eligibleParticipants.length === 0 ? "not-allowed" : "pointer",
                  boxShadow: "0 0 45px rgba(251, 191, 36, 0.45), 0 12px 30px rgba(0,0,0,0.45)",
                  opacity: eligibleParticipants.length === 0 ? 0.5 : 1,
                  whiteSpace: "nowrap",
                }}
              >
                {eligibleParticipants.length === 0 ? "ALL MEMBERS DRAWN" : "DRAW WINNER"}
              </button>
              <div style={{ marginTop: "12px", fontSize: "0.8rem", color: "#94a3b8", fontWeight: 600 }}>
                Shortcuts: Space Draw · C Category · P Prizes · B Music · M Mute · W Winners · F Fullscreen
              </div>
            </div>
          ) : null
        ) : phase === "spinning" || phase === "suspense" ? (
          <div
            style={{
              background: "rgba(5, 14, 28, 0.84)",
              border: phase === "suspense" ? "2px solid #fbbf24" : "2px solid #4EB1CB",
              borderRadius: "28px",
              padding: "28px 54px",
              minWidth: "min(760px, 90vw)",
              textAlign: "center",
              boxShadow:
                phase === "suspense"
                  ? "0 0 80px rgba(251, 191, 36, 0.55)"
                  : "0 0 60px rgba(78, 177, 203, 0.4)",
            }}
          >
            <div
              style={{
                fontSize: "0.85rem",
                fontWeight: 800,
                letterSpacing: "0.22em",
                color: phase === "suspense" ? "#fde68a" : "#67e8f9",
                marginBottom: "10px",
                textTransform: "uppercase",
              }}
            >
              {phase === "suspense" ? "AND THE WINNER IS..." : "SELECTING WINNER..."}
            </div>
            <div
              style={{
                fontSize: "clamp(2.2rem, 5.5vw, 4.4rem)",
                fontWeight: 900,
                color: "#ffffff",
                lineHeight: 1.15,
                textShadow: "0 4px 24px rgba(0,0,0,0.6)",
              }}
            >
              {tickerName}
            </div>
          </div>
        ) : (
          currentWinner && (
            <div
              style={{
                pointerEvents: "auto",
                background: "linear-gradient(160deg, rgba(10, 26, 48, 0.94) 0%, rgba(12, 48, 72, 0.95) 100%)",
                border: "2.5px solid #fbbf24",
                borderRadius: "32px",
                padding: "32px 48px",
                maxWidth: "min(780px, 92vw)",
                width: "100%",
                textAlign: "center",
                boxShadow: "0 0 90px rgba(251, 191, 36, 0.45), 0 24px 60px rgba(0,0,0,0.6)",
              }}
            >
              <div
                style={{
                  fontSize: "0.95rem",
                  fontWeight: 900,
                  letterSpacing: "0.24em",
                  color: "#fde68a",
                  marginBottom: "18px",
                  textTransform: "uppercase",
                }}
              >
                CONGRATULATIONS
              </div>

              {/* Winner Avatar */}
              <div
                style={{
                  width: "118px",
                  height: "118px",
                  borderRadius: "50%",
                  margin: "0 auto 18px",
                  border: "4px solid #fbbf24",
                  background: "linear-gradient(135deg, #4EB1CB 0%, #0e7490 100%)",
                  overflow: "hidden",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 0 36px rgba(251, 191, 36, 0.4)",
                }}
              >
                {currentWinner.profilePicture ? (
                  <img
                    src={`/uploads/profile_pictures/${currentWinner.profilePicture}`}
                    alt={currentWinner.fullName}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <span style={{ fontSize: "2.6rem", fontWeight: 900, color: "#ffffff" }}>
                    {`${currentWinner.firstName[0] || ""}${currentWinner.lastName[0] || ""}`.toUpperCase()}
                  </span>
                )}
              </div>

              <div
                style={{
                  fontSize: "clamp(2.2rem, 5.4vw, 4.2rem)",
                  fontWeight: 900,
                  color: "#ffffff",
                  lineHeight: 1.1,
                  marginBottom: "10px",
                  textShadow: "0 4px 20px rgba(0,0,0,0.5)",
                }}
              >
                {currentWinner.fullName}
              </div>

              <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px", flexWrap: "wrap", marginBottom: "10px" }}>
                <span
                  style={{
                    background: "rgba(255, 255, 255, 0.12)",
                    border: "1px solid rgba(255, 255, 255, 0.25)",
                    color: "#e2e8f0",
                    borderRadius: "999px",
                    padding: "5px 14px",
                    fontSize: "0.82rem",
                    fontWeight: 700,
                  }}
                >
                  {currentWinner.memberType || "Family Member"}
                </span>
                <span
                  style={{
                    background: "rgba(78, 177, 203, 0.22)",
                    border: "1px solid #4EB1CB",
                    color: "#a5f3fc",
                    borderRadius: "999px",
                    padding: "5px 14px",
                    fontSize: "0.82rem",
                    fontWeight: 800,
                  }}
                >
                  {currentWinner.ageGroup}
                </span>
                <span
                  style={{
                    background: "rgba(251, 191, 36, 0.22)",
                    border: "1px solid #fbbf24",
                    color: "#fde68a",
                    borderRadius: "999px",
                    padding: "5px 16px",
                    fontSize: "0.88rem",
                    fontWeight: 800,
                  }}
                >
                  Won: {activePrizeLabel}
                </span>
              </div>

              {currentWinner.ministriesText && currentWinner.ministriesText !== "None" && (
                <div style={{ fontSize: "0.85rem", color: "#94d2e8", fontWeight: 600, marginBottom: "22px" }}>
                  {currentWinner.ministriesText}
                </div>
              )}
              {(!currentWinner.ministriesText || currentWinner.ministriesText === "None") && (
                <div style={{ height: "14px" }} />
              )}

              {!isFullscreen && (
                <div style={{ display: "flex", justifyContent: "center", gap: "12px", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={handleConfirmWinner}
                    style={{
                      background: "linear-gradient(135deg, #4EB1CB 0%, #0e7490 100%)",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "12px",
                      padding: "13px 28px",
                      fontSize: "0.98rem",
                      fontWeight: 800,
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    Confirm Winner &amp; Next Draw (Enter)
                  </button>
                  <button
                    type="button"
                    onClick={handleRedrawNotPresent}
                    style={{
                      background: "rgba(255,255,255,0.1)",
                      color: "#e2e8f0",
                      border: "1px solid rgba(255,255,255,0.25)",
                      borderRadius: "12px",
                      padding: "13px 22px",
                      fontSize: "0.92rem",
                      fontWeight: 700,
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    Skip / Not Present (S)
                  </button>
                </div>
              )}
            </div>
          )
        )}
      </div>

      {/* Winners History Slide-Out Drawer */}
      {winnersDrawerOpen && (
        <div
          onClick={() => setWinnersDrawerOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 50,
            background: "rgba(0,0,0,0.55)",
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "min(420px, 92vw)",
              height: "100%",
              background: "#0b192c",
              borderLeft: "1px solid rgba(255,255,255,0.14)",
              padding: "20px",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
              <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800, color: "#fde68a" }}>
                Winners List ({winnersHistory.length})
              </h3>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                {winnersHistory.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={handleExportWinnersCsv}
                      style={{
                        background: "rgba(16, 185, 129, 0.2)",
                        color: "#6ee7b7",
                        border: "1px solid rgba(16, 185, 129, 0.4)",
                        borderRadius: "8px",
                        padding: "5px 10px",
                        fontSize: "0.74rem",
                        fontWeight: 700,
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                      }}
                    >
                      CSV
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyWinnersList}
                      style={{
                        background: "rgba(78, 177, 203, 0.2)",
                        color: "#a5f3fc",
                        border: "1px solid rgba(78, 177, 203, 0.4)",
                        borderRadius: "8px",
                        padding: "5px 10px",
                        fontSize: "0.74rem",
                        fontWeight: 700,
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {copiedList ? "Copied!" : "Copy"}
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setWinnersDrawerOpen(false)}
                  style={{
                    background: "rgba(255,255,255,0.1)",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "8px",
                    width: "32px",
                    height: "32px",
                    cursor: "pointer",
                  }}
                >
                  ×
                </button>
              </div>
            </div>

            <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "10px" }}>
              {winnersHistory.length === 0 ? (
                <p style={{ color: "#94a3b8", fontSize: "0.85rem" }}>No winners drawn yet.</p>
              ) : (
                winnersHistory.map((w, idx) => (
                  <div
                    key={w.id}
                    style={{
                      background: "rgba(255,255,255,0.06)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "12px",
                      padding: "10px 12px",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
                      <strong style={{ fontSize: "0.9rem", color: "#ffffff" }}>
                        #{winnersHistory.length - idx} {w.participant.fullName}
                      </strong>
                      <span style={{ fontSize: "0.72rem", color: "#94a3b8" }}>{w.drawnAt}</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "4px", gap: "8px" }}>
                      <span style={{ fontSize: "0.78rem", color: "#fde68a", fontWeight: 700 }}>
                        {w.prize}
                      </span>
                      <span style={{ fontSize: "0.7rem", color: "#94d2e8", fontWeight: 600 }}>
                        {w.participant.memberType || "Member"} · {w.participant.ageGroup}
                      </span>
                    </div>
                    {w.participant.ministriesText && w.participant.ministriesText !== "None" && (
                      <div style={{ fontSize: "0.68rem", color: "#94a3b8", marginTop: "3px" }}>
                        {w.participant.ministriesText}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setResetPassword("");
                setResetPasswordError("");
                setResetModalOpen(true);
              }}
              style={{
                marginTop: "12px",
                background: "rgba(239, 68, 68, 0.2)",
                color: "#fca5a5",
                border: "1px solid rgba(239, 68, 68, 0.45)",
                borderRadius: "10px",
                padding: "10px 14px",
                fontSize: "0.82rem",
                fontWeight: 700,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              Reset Raffle Pool
            </button>
          </div>
        </div>
      )}

      {/* Stage Keyboard Shortcuts Cheat-Sheet Modal */}
      {shortcutsModalOpen && (
        <div
          onClick={() => setShortcutsModalOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 85,
            background: "rgba(0,0,0,0.68)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#0b192c",
              border: "1.5px solid rgba(78, 177, 203, 0.5)",
              borderRadius: "18px",
              padding: "22px 24px",
              width: "100%",
              maxWidth: "460px",
              boxShadow: "0 20px 60px rgba(0,0,0,0.65)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
              <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800, color: "#fde68a" }}>
                Stage Keyboard Shortcuts
              </h3>
              <button
                type="button"
                onClick={() => setShortcutsModalOpen(false)}
                style={{
                  background: "rgba(255,255,255,0.1)",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  width: "30px",
                  height: "30px",
                  cursor: "pointer",
                }}
              >
                ×
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {[
                { key: "Space", desc: "Draw Winner (spin the 3D stage)" },
                { key: "Enter", desc: "Confirm Winner & Next Draw" },
                { key: "S", desc: "Skip Winner (Not Present)" },
                { key: "C", desc: "Cycle Category (All → Adults → Youth → Kids)" },
                { key: "P", desc: "Open / Close Prizes Picker" },
                { key: "W", desc: "Open / Close Winners List Drawer" },
                { key: "B", desc: "Toggle Christmas Background Music" },
                { key: "M", desc: "Mute / Unmute All Audio" },
                { key: "F", desc: "Toggle Clean Broadcast Fullscreen" },
                { key: "? / H", desc: "Show / Hide This Shortcuts Guide" },
                { key: "Esc", desc: "Close Any Open Popup" },
              ].map((item) => (
                <div
                  key={item.key}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "12px",
                    padding: "7px 10px",
                    borderRadius: "10px",
                    background: "rgba(255,255,255,0.05)",
                  }}
                >
                  <span style={{ fontSize: "0.82rem", color: "#e2e8f0" }}>{item.desc}</span>
                  <kbd
                    style={{
                      background: "#1e293b",
                      color: "#67e8f9",
                      border: "1px solid rgba(78, 177, 203, 0.45)",
                      borderRadius: "6px",
                      padding: "3px 9px",
                      fontSize: "0.74rem",
                      fontWeight: 800,
                      fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {item.key}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Password-Protected Reset Modal (Password: Godisgood) */}
      {resetModalOpen && (
        <div
          onClick={() => setResetModalOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 80,
            background: "rgba(0,0,0,0.68)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
          }}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handlePasswordResetSubmit}
            style={{
              background: "#0f172a",
              border: "1.5px solid rgba(239, 68, 68, 0.45)",
              borderRadius: "16px",
              padding: "22px",
              width: "100%",
              maxWidth: "400px",
              boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
            }}
          >
            <h3 style={{ margin: "0 0 6px", fontSize: "1.05rem", fontWeight: 800, color: "#ffffff" }}>
              Reset Raffle Pool
            </h3>
            <p style={{ margin: "0 0 14px", fontSize: "0.82rem", color: "#94a3b8", lineHeight: 1.45 }}>
              Enter the admin reset password to clear all winners and restore all active members into the draw.
            </p>

            <input
              type="password"
              value={resetPassword}
              onChange={(e) => {
                setResetPassword(e.target.value);
                setResetPasswordError("");
              }}
              placeholder="Enter reset password..."
              autoFocus
              style={{
                width: "100%",
                boxSizing: "border-box",
                background: "#1e293b",
                color: "#ffffff",
                border: resetPasswordError ? "1px solid #ef4444" : "1px solid #334155",
                borderRadius: "10px",
                padding: "10px 12px",
                fontSize: "0.9rem",
                outline: "none",
                marginBottom: "8px",
              }}
            />

            {resetPasswordError && (
              <div style={{ color: "#fca5a5", fontSize: "0.78rem", fontWeight: 600, marginBottom: "10px" }}>
                {resetPasswordError}
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "8px" }}>
              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                style={{
                  background: "rgba(255,255,255,0.1)",
                  color: "#e2e8f0",
                  border: "none",
                  borderRadius: "8px",
                  padding: "9px 14px",
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                style={{
                  background: "#ef4444",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "9px 16px",
                  fontSize: "0.82rem",
                  fontWeight: 800,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                Confirm Reset
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

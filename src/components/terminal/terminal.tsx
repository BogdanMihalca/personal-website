"use client";

import {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useCallback,
} from "react";
import { motion, MotionConfig } from "framer-motion";
import { home } from "@/site.config";
import { GamePad } from "./game-pad";
import { TerminalSnakeGame } from "./terminal-snake-game";
import { TerminalPongGame } from "./terminal-pong-game";
import { TerminalTetrisGame } from "./terminal-tetris-game";
import "./terminal.css";

interface TerminalLine {
  id: number;
  type:
    | "command"
    | "output"
    | "error"
    | "system"
    | "success"
    | "warning"
    | "hack"
    | "info";
  content: string;
  timestamp: Date;
  delay?: number;
}

interface GameState {
  score: number;
  level: number;
  lives: number;
  isActive: boolean;
  gameType: "snake" | "pong" | "tetris" | null;
}

interface HackingState {
  isActive: boolean;
  target: string;
  progress: number;
  stage: string;
  difficulty: number;
}

interface APICache {
  [key: string]: {
    data: unknown;
    timestamp: number;
    ttl: number;
  };
}

interface TerminalProps {
  onClose: () => void;
}

/** Terminal 0, the command line of the old site. Opens over the page. */
export function Terminal({ onClose }: TerminalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const gameRef = useRef<HTMLDivElement>(null);
  const [isBooting, setIsBooting] = useState(false);
  const [lines, setLines] = useState<TerminalLine[]>([]);
  const [currentInput, setCurrentInput] = useState("");
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isTyping, setIsTyping] = useState(false);
  const [hackingProgress, setHackingProgress] = useState(0);
  const [matrixRain, setMatrixRain] = useState<string[]>([]);
  const [gameState, setGameState] = useState<GameState>({
    score: 0,
    level: 1,
    lives: 3,
    isActive: false,
    gameType: null,
  });
  const [hackingState, setHackingState] = useState<HackingState>({
    isActive: false,
    target: "",
    progress: 0,
    stage: "idle",
    difficulty: 1,
  });
  const [apiCache, setApiCache] = useState<APICache>({});
  const [isMinimized, setIsMinimized] = useState(false);
  const [aiChatMode, setAiChatMode] = useState(false);
  const [musicVisualizerActive, setMusicVisualizerActive] = useState(false);
  const [digitalArtMode, setDigitalArtMode] = useState(false);
  const [timeWarpActive, setTimeWarpActive] = useState(false);
  const [neonParticles, setNeonParticles] = useState<
    Array<{ id: number; x: number; y: number; color: string }>
  >([]);
  const [glitchIntensity, setGlitchIntensity] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(true);
  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      timersRef.current.delete(id);
      if (mountedRef.current) fn();
    }, ms);
    timersRef.current.add(id);
    return id;
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    const timers = timersRef.current;
    return () => {
      mountedRef.current = false;
      timers.forEach(clearTimeout);
      timers.clear();
    };
  }, []);

  // Enhanced boot sequence
  const bootSequence = useCallback(async () => {
    setIsBooting(true);
    setLines([]);

    const bootMessages = [
      {
        content: "█▓▒░ NEURAL INTERFACE INITIALIZING ░▒▓█",
        type: "system" as const,
        delay: 100,
      },
      {
        content: "🔋 Power systems online... OK",
        type: "success" as const,
        delay: 200,
      },
      {
        content: "🧠 Neural pathways established... OK",
        type: "success" as const,
        delay: 300,
      },
      {
        content: "🌐 Quantum network protocols activated... OK",
        type: "success" as const,
        delay: 200,
      },
      {
        content: "🔐 Encryption matrices synchronized... OK",
        type: "success" as const,
        delay: 250,
      },
      {
        content: "⚡ Cyberdeck ready for neural linking",
        type: "hack" as const,
        delay: 400,
      },
      {
        content: `
╔═══════════════════════════════════════════════════════════╗
║  ▄████▄ ▓██   ██▓ ▄▄▄▄  ▓█████  ██▀███  ███▄    █ ▓█████  ║
║ ▒██▀ ▀█  ▒██  ██▒▓█████▄▓█   ▀ ▓██ ▒ ██▒▓██ ▀█   █ ▓█   ▀  ║
║ ▒▓█    ▄ ▒██ ██░▒██▒ ▄██▒███   ▓██ ░▄█ ▒▓██  ▀█ ██▒▒███    ║
║ ▒▓▓▄ ▄██▒░ ▐██▓░▒██░█▀  ▒▓█  ▄ ▒██▀▀█▄  ▓██▒  ▐▌██▒▒▓█  ▄  ║
║ ▒ ▓███▀ ░░ ██▒▓░░▓█  ▀█▓░▒████▒░██▓ ▒██▒▒██░   ▓██░░▒████▒ ║
║ ░ ░▒ ▒  ░ ██▒▒▒ ░▒▓███▀▒░░ ▒░ ░░ ▒▓ ░▒▓░░ ▒░   ▒ ▒ ░░ ▒░ ░ ║
║   ░  ▒  ▓██ ░▒░ ▒░▒   ░  ░ ░  ░  ░▒ ░ ▒░░ ░░   ░ ▒░ ░ ░  ░ ║
║ ░       ▒ ▒ ░░  ░    ░      ░     ░░   ░    ░   ░ ░    ░    ║
╚═══════════════════════════════════════════════════════════╝`,
        type: "info" as const,
        delay: 500,
      },
      {
        content:
          '💻 NEURAL LINK ESTABLISHED | Type "help" to access command matrix',
        type: "hack" as const,
        delay: 300,
      },
    ];

    for (const message of bootMessages) {
      await new Promise((resolve) => setTimeout(resolve, message.delay));
      const newLine: TerminalLine = {
        id: Date.now() + Math.random(),
        type: message.type,
        content: message.content,
        timestamp: new Date(),
      };
      setLines((prev) => [...prev, newLine]);
    }

    setIsBooting(false);
  }, []);

  // Initialize terminal on first open
  useEffect(() => {
    bootSequence();
  }, [bootSequence]);

  // Restore focus explicitly when Terminal 0 closes and unmounts
  useLayoutEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    return () => {
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  // A modal dialog keeps the focus inside. Minimized, the page is usable again.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isMinimized) dialog.show();
    else dialog.showModal();
    return () => dialog.close();
  }, [isMinimized]);

  // The games use letter keys, which must not end up in the command line
  useEffect(() => {
    if (gameState.isActive) gameRef.current?.focus();
  }, [gameState.isActive, gameState.gameType]);

  // Enhanced matrix rain effect with better performance
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const chars =
      "01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン█▓▒░╠╣║╚╗╔╩╦╬≡±≈÷×ƒ∂δ∞φε∩≡∴∵∈∋⊕⊗⊥⊆⊇⊂⊃∪∩";
    const colors = [
      "text-green-400/20",
      "text-cyan-400/20",
      "text-blue-400/20",
      "text-purple-400/20",
      "text-pink-400/20",
    ];

    const interval = setInterval(() => {
      setMatrixRain((prev) => {
        const newRain = [...prev];
        if (newRain.length < 40) {
          const char = chars[Math.floor(Math.random() * chars.length)];
          const color = colors[Math.floor(Math.random() * colors.length)];
          newRain.push(`${color}:${char}`);
        } else {
          newRain.shift();
          const char = chars[Math.floor(Math.random() * chars.length)];
          const color = colors[Math.floor(Math.random() * colors.length)];
          newRain.push(`${color}:${char}`);
        }
        return newRain;
      });
    }, 120);

    return () => clearInterval(interval);
  }, []);

  // Auto-scroll to bottom with smooth behavior
  useEffect(() => {
    if (terminalRef.current && lines.length > 0) {
      // Force scroll to bottom when new content is added
      setTimeout(() => {
        if (terminalRef.current) {
          terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
        }
      }, 50);
    }
  }, [lines]);

  // Focus management
  useEffect(() => {
    if (inputRef.current && !isBooting) {
      inputRef.current.focus();
    }
  }, [isBooting]);

  // Utility functions
  const getCachedData = (key: string) => {
    const cached = apiCache[key];
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      return cached.data;
    }
    return null;
  };

  const setCachedData = (key: string, data: unknown, ttl: number = 300000) => {
    setApiCache((prev) => ({
      ...prev,
      [key]: { data, timestamp: Date.now(), ttl },
    }));
  };

  const addLine = (content: string, type: TerminalLine["type"] = "output") => {
    const newLine: TerminalLine = {
      id: Date.now() + Math.random(),
      type,
      content,
      timestamp: new Date(),
    };
    setLines((prev) => [...prev, newLine]);
  };

  const typeWriter = async (
    text: string,
    type: TerminalLine["type"] = "output",
    speed: number = 30
  ) => {
    setIsTyping(true);
    const words = text.split(" ");
    let currentText = "";

    const tempId = Date.now() + Math.random();

    for (const word of words) {
      currentText += (currentText ? " " : "") + word;
      setLines((prev) => {
        const filtered = prev.filter((line) => line.id !== tempId);
        return [
          ...filtered,
          {
            id: tempId,
            type,
            content: currentText + "█",
            timestamp: new Date(),
          },
        ];
      });
      await new Promise((resolve) => setTimeout(resolve, speed));
    }

    setLines((prev) => {
      const filtered = prev.filter((line) => line.id !== tempId);
      return [
        ...filtered,
        {
          id: Date.now() + Math.random(),
          type,
          content: text,
          timestamp: new Date(),
        },
      ];
    });

    setIsTyping(false);
  };

  // Enhanced weather API with better formatting
  const fetchRealWeather = async (city: string = home.city) => {
    addLine(`🛰️ Accessing weather satellites for ${city}...`, "system");

    const cacheKey = `weather_${city}`;
    const cached = getCachedData(cacheKey);

    if (cached) {
      const data = cached as {
        weather?: Array<{ description: string }>;
        main?: {
          temp: number;
          humidity: number;
          feels_like: number;
          pressure: number;
        };
        wind?: { speed: number };
        sys?: { sunrise: number; sunset: number };
        name?: string;
      };

      await typeWriter(`🌍 Weather data for ${data.name || city}:`, "success");
      addLine(
        `☁️ Condition: ${
          data.weather?.[0]?.description || "Clear"
        } | ${Math.round(data.main?.temp || 20)}°C`,
        "output"
      );
      addLine(
        `💨 Wind: ${data.wind?.speed || 5} m/s | 💧 Humidity: ${
          data.main?.humidity || 60
        }%`,
        "output"
      );
      addLine(
        `🌅 Sunrise: ${new Date(
          (data.sys?.sunrise || 0) * 1000
        ).toLocaleTimeString()}`,
        "output"
      );
      return;
    }

    try {
      const response = await fetch(
        `/api/weather?q=${encodeURIComponent(city)}`
      );
      if (response.ok) {
        const data = await response.json();
        setCachedData(cacheKey, data);

        await typeWriter(
          `🌍 Weather satellite lock acquired for ${data.name || city}`,
          "success"
        );
        addLine(
          `☁️ ${data.weather?.[0]?.description || "Clear"} | 🌡️ ${Math.round(
            data.main?.temp || 20
          )}°C`,
          "output"
        );
        addLine(
          `💨 Wind: ${data.wind?.speed || 5} m/s | 💧 Humidity: ${
            data.main?.humidity || 60
          }%`,
          "output"
        );
        addLine(
          `🌅 Sunrise: ${new Date(
            (data.sys?.sunrise || 0) * 1000
          ).toLocaleTimeString()}`,
          "output"
        );
        addLine(
          `🌆 Sunset: ${new Date(
            (data.sys?.sunset || 0) * 1000
          ).toLocaleTimeString()}`,
          "output"
        );
        addLine(
          `🌡️ Feels like: ${Math.round(
            data.main?.feels_like || 20
          )}°C | 📊 Pressure: ${data.main?.pressure || 1013}hPa`,
          "output"
        );
      } else {
        addLine("❌ Weather satellite network offline", "error");
      }
    } catch {
      addLine("❌ Connection to weather network failed", "error");
    }
  };

  // Enhanced moon phase API
  const fetchMoonPhase = async () => {
    addLine("🌙 Initiating lunar observation protocol...", "system");

    const cacheKey = "moon_phase";
    const cached = getCachedData(cacheKey);

    if (cached) {
      const data = cached as { data?: { imageUrl?: string; phase?: string } };
      if (data.data?.imageUrl) {
        await typeWriter(
          "🌙 Lunar data retrieved from orbital cache",
          "success"
        );
        addLine(`🌓 Current phase: ${data.data.phase || "Unknown"}`, "output");
        addLine(`📸 Observatory image: ${data.data.imageUrl}`, "output");
      }
      return;
    }

    try {
      const response = await fetch(
        `/api/moon-phase?lat=${home.lat}&lon=${home.lon}`
      );
      if (response.ok) {
        const data = await response.json();
        setCachedData(cacheKey, data, 3600000);

        await typeWriter("🌙 Lunar observation protocol complete", "success");
        if (data.data?.imageUrl) {
          addLine(`📸 Moon phase captured: ${data.data.imageUrl}`, "output");
        }
        addLine(
          `🌓 Current lunar phase: ${
            data.data?.phase || "Calculating orbital position..."
          }`,
          "output"
        );
      } else {
        addLine("❌ Lunar observation network offline", "error");
      }
    } catch {
      addLine("❌ Connection to lunar satellites failed", "error");
    }
  };

  // Enhanced crypto with better error handling and type safety
  const fetchRealCrypto = async () => {
    addLine("₿ Asking api.coingecko.com for prices...", "system");

    const cacheKey = "crypto_prices";
    const cached = getCachedData(cacheKey);

    if (cached) {
      const data = cached as Record<
        string,
        { usd?: number; usd_24h_change?: number }
      >;
      await typeWriter("💰 Blockchain data synchronized", "success");

      Object.entries(data).forEach(([coin, info]) => {
        const coinInfo = info as { usd?: number; usd_24h_change?: number };
        const change = (coinInfo.usd_24h_change || 0) > 0 ? "+" : "";
        const emoji = (coinInfo.usd_24h_change || 0) > 0 ? "🟢" : "🔴";
        const priceFormatted =
          coinInfo.usd?.toLocaleString("en-US", {
            style: "currency",
            currency: "USD",
            minimumFractionDigits: 2,
            maximumFractionDigits: 8,
          }) || "$0.00";

        addLine(
          `${getCoinEmoji(
            coin
          )} ${coin.toUpperCase()}: ${priceFormatted} (${change}${coinInfo.usd_24h_change?.toFixed(
            2
          )}%) ${emoji}`,
          "output"
        );
      });
      return;
    }

    try {
      const response = await fetch(
        "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,cardano,solana,dogecoin&vs_currencies=usd&include_24hr_change=true"
      );

      if (response.ok) {
        const data = await response.json();
        setCachedData(cacheKey, data, 60000);

        await typeWriter("💰 Blockchain networks synchronized", "success");

        Object.entries(data).forEach(([coin, info]) => {
          const coinInfo = info as { usd?: number; usd_24h_change?: number };
          const change = (coinInfo.usd_24h_change || 0) > 0 ? "+" : "";
          const emoji = (coinInfo.usd_24h_change || 0) > 0 ? "🟢" : "🔴";
          const priceFormatted =
            coinInfo.usd?.toLocaleString("en-US", {
              style: "currency",
              currency: "USD",
              minimumFractionDigits: 2,
              maximumFractionDigits: 8,
            }) || "$0.00";

          addLine(
            `${getCoinEmoji(
              coin
            )} ${coin.toUpperCase()}: ${priceFormatted} (${change}${coinInfo.usd_24h_change?.toFixed(
              2
            )}%) ${emoji}`,
            "output"
          );
        });
      } else {
        addLine("❌ Blockchain networks unreachable", "error");
      }
    } catch {
      addLine("❌ Crypto exchange protocols failed", "error");
    }
  };

  const getCoinEmoji = (coin: string): string => {
    const emojis: Record<string, string> = {
      bitcoin: "₿",
      ethereum: "⟠",
      cardano: "₳",
      solana: "◎",
      dogecoin: "🐕",
    };
    return emojis[coin] || "🪙";
  };

  // Enhanced interactive hacking minigame with better progression
  const startHackingMinigame = async (target: string) => {
    setHackingState({
      isActive: true,
      target,
      progress: 0,
      stage: "scanning",
      difficulty: Math.floor(Math.random() * 3) + 1,
    });

    await typeWriter(
      `🔴 INITIATING CYBER ASSAULT ON: ${target.toUpperCase()}`,
      "hack"
    );
    addLine(
      "⚠️  WARNING: Unauthorized intrusion detected. Continue? [y/N]",
      "warning"
    );

    const stages = [
      { text: "🔍 Scanning target infrastructure...", risk: 0.1 },
      { text: "🛡️ Analyzing firewall configurations...", risk: 0.2 },
      { text: "🔐 Exploiting buffer overflow vulnerabilities...", risk: 0.4 },
      { text: "💾 Accessing root filesystem...", risk: 0.6 },
      { text: "🎯 Extracting sensitive databases...", risk: 0.8 },
      { text: "🌐 Establishing persistent backdoor...", risk: 0.3 },
    ];

    for (let i = 0; i < stages.length; i++) {
      const stage = stages[i];
      const progress = ((i + 1) / stages.length) * 100;

      setHackingProgress(progress);
      await typeWriter(stage.text, "hack", 20);

      // Dynamic security events based on risk level
      if (Math.random() < stage.risk) {
        addLine("⚠️ INTRUSION DETECTION SYSTEM TRIGGERED!", "warning");
        await new Promise((resolve) => setTimeout(resolve, 800));

        if (Math.random() < 0.7) {
          await typeWriter(
            "✅ Deploying counter-intrusion protocols... Success",
            "success"
          );
        } else {
          addLine("🚨 SECURITY BREACH DETECTED - ABORTING SEQUENCE", "error");
          setHackingState((prev) => ({ ...prev, isActive: false }));
          setHackingProgress(0);
          return;
        }
      }

      await new Promise((resolve) => setTimeout(resolve, 1200));
    }

    setHackingProgress(100);
    await typeWriter("🎉 CYBER ASSAULT COMPLETED SUCCESSFULLY!", "success");

    const credits = Math.floor(Math.random() * 999999) + 100000;
    const xp = Math.floor(Math.random() * 500) + 200;
    const accessLevel = ["USER", "ADMIN", "ROOT", "SUPERUSER"][
      Math.floor(Math.random() * 4)
    ];

    addLine(`💰 Credits extracted: ${credits.toLocaleString()}`, "output");
    addLine(`🏆 Experience gained: ${xp} XP`, "output");
    addLine(`🔑 Access level obtained: ${accessLevel}`, "success");

    setHackingState((prev) => ({ ...prev, isActive: false }));
    setHackingProgress(0);
  };

  // Enhanced ASCII art with multiple variants
  const generateRandomArt = () => {
    const arts = [
      `
    ███╗   ██╗███████╗██╗   ██╗██████╗  █████╗ ██╗     
    ████╗  ██║██╔════╝██║   ██║██╔══██╗██╔══██╗██║     
    ██╔██╗ ██║█████╗  ██║   ██║██████╔╝███████║██║     
    ██║╚██╗██║██╔══╝  ██║   ██║██╔══██╗██╔══██║██║     
    ██║ ╚████║███████╗╚██████╔╝██║  ██║██║  ██║███████╗
    ╚═╝  ╚═══╝╚══════╝ ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝╚══════╝`,
      `
      ████████╗███████╗██████╗ ███╗   ███╗██╗███╗   ██╗ █████╗ ██╗     
      ╚══██╔══╝██╔════╝██╔══██╗████╗ ████║██║████╗  ██║██╔══██╗██║     
         ██║   █████╗  ██████╔╝██╔████╔██║██║██╔██╗ ██║███████║██║     
         ██║   ██╔══╝  ██╔══██╗██║╚██╔╝██║██║██║╚██╗██║██╔══██║██║     
         ██║   ███████╗██║  ██║██║ ╚═╝ ██║██║██║ ╚████║██║  ██║███████╗
         ╚═╝   ╚══════╝╚═╝  ╚═╝╚═╝     ╚═╝╚═╝╚═╝  ╚═══╝╚═╝  ╚═╝╚══════╝`,
      `
    ╔══════════════════════════════════════╗
    ║      CYBERPUNK NEURAL INTERFACE      ║
    ║  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  ║
    ║  █ ▄▄▄▄▄ █▀█ █▄▄▄▄▄▄▄ █ ▄▄▄▄▄ █    ║
    ║  █ █████ █▀█ █ ████████ █ █████ █    ║
    ║  █▄▄▄▄▄▄▄█▄█▄█▄▄▄▄▄▄▄▄▄█▄▄▄▄▄▄▄█    ║
    ║  ▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄    ║
    ╚══════════════════════════════════════╝`,
      `
    ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
    ░  ██████╗██╗   ██╗██████╗ ███████╗ ░
    ░ ██╔════╝╚██╗ ██╔╝██╔══██╗██╔════╝ ░
    ░ ██║      ╚████╔╝ ██████╔╝█████╗   ░
    ░ ██║       ╚██╔╝  ██╔══██╗██╔══╝   ░
    ░ ╚██████╗   ██║   ██████╔╝███████╗ ░
    ░  ╚═════╝   ╚═╝   ╚═════╝ ╚══════╝ ░
    ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░`,
    ];

    const randomArt = arts[Math.floor(Math.random() * arts.length)];
    addLine(randomArt, "success");
  };

  // Enhanced game launcher with better feedback
  const startGame = (gameType: "snake" | "pong" | "tetris") => {
    setGameState((prev) => ({ ...prev, isActive: true, gameType }));

    switch (gameType) {
      case "snake":
        addLine("🐍 NEURAL SNAKE PROTOCOL ACTIVATED", "hack");
        addLine(
          "⚡ Controls: WASD keys | Objective: Consume data blocks",
          "info"
        );
        break;
      case "pong":
        addLine("🏓 NEURAL PONG SIMULATION LOADED", "hack");
        addLine(
          "⚡ Controls: W/S keys | Objective: Deflect neural packets",
          "info"
        );
        break;
      case "tetris":
        addLine("🎮 NEURAL TETRIS MATRIX ENGAGED", "hack");
        addLine(
          "⚡ Controls: A/D to move, S to drop | Objective: Complete matrix lines",
          "info"
        );
        break;
    }
    addLine('💾 Type "game stop" to disconnect from simulation', "output");
  };

  // Creative feature: Generate digital art
  const generateDigitalArt = async () => {
    const artPatterns = [
      {
        name: "Cyberpunk City",
        art: `
    ▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄
    ███▀▀▀███▀▀▀███▀▀▀███▀▀▀███▀▀▀███▀▀▀███▀▀▀███▀▀▀███▀▀▀███▀▀▀███▀▀▀███
    ███   ███   ███   ███   ███   ███   ███   ███   ███   ███   ███   ███
    ███▄▄▄███▄▄▄███▄▄▄███▄▄▄███▄▄▄███▄▄▄███▄▄▄███▄▄▄███▄▄▄███▄▄▄███▄▄▄███
    ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀
    ░░░█▀▀█░▓▓▓░█▀▀█░░░█▀▀█░▓▓▓░█▀▀█░░░█▀▀█░▓▓▓░█▀▀█░░░█▀▀█░▓▓▓░█▀▀█░░░
    ░░░█▄▄█░▓▓▓░█▄▄█░░░█▄▄█░▓▓▓░█▄▄█░░░█▄▄█░▓▓▓░█▄▄█░░░█▄▄█░▓▓▓░█▄▄█░░░
    ░░░▀▀▀▀░▓▓▓░▀▀▀▀░░░▀▀▀▀░▓▓▓░▀▀▀▀░░░▀▀▀▀░▓▓▓░▀▀▀▀░░░▀▀▀▀░▓▓▓░▀▀▀▀░░░`,
      },
      {
        name: "Neural Network",
        art: `
    ╔══════════════════════════════════════════════════════════════════════╗
    ║  ○───────○───────○          ○───────○───────○          ○───────○     ║
    ║  │╲     ╱│╲     ╱│          │╲     ╱│╲     ╱│          │╲     ╱│     ║
    ║  │ ╲   ╱ │ ╲   ╱ │          │ ╲   ╱ │ ╲   ╱ │          │ ╲   ╱ │     ║
    ║  │  ╲ ╱  │  ╲ ╱  │          │  ╲ ╱  │  ╲ ╱  │          │  ╲ ╱  │     ║
    ║  │   ○   │   ○   │    ○─────│   ○   │   ○   │─────○    │   ○   │     ║
    ║  │  ╱ ╲  │  ╱ ╲  │          │  ╱ ╲  │  ╱ ╲  │          │  ╱ ╲  │     ║
    ║  │ ╱   ╲ │ ╱   ╲ │          │ ╱   ╲ │ ╱   ╲ │          │ ╱   ╲ │     ║
    ║  │╱     ╲│╱     ╲│          │╱     ╲│╱     ╲│          │╱     ╲│     ║
    ║  ○───────○───────○          ○───────○───────○          ○───────○     ║
    ╚══════════════════════════════════════════════════════════════════════╝`,
      },
      {
        name: "Quantum Field",
        art: `
    ∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞
    ∞    ∿∿∿     ∾∾∾∾     ≋≋≋≋≋     ∿∿∿∿     ∾∾∾     ≋≋≋≋     ∿∿∿∿    ∞
    ∞   ∿   ∿   ∾     ∾   ≋     ≋   ∿    ∿   ∾   ∾   ≋    ≋   ∿    ∿   ∞
    ∞  ∿     ∿ ∾       ∾ ≋       ≋ ∿      ∿ ∾     ∾ ≋      ≋ ∿      ∿  ∞
    ∞ ∿       ∾         ≋         ∿        ∾       ≋        ∿        ∾ ∞
    ∞∿         ≋       ∿ ∾       ≋ ∿      ∾ ≋     ∿ ∾      ≋ ∿      ∾  ∞
    ∞≋           ∿   ∾     ≋   ∿     ∾   ≋     ∿   ∾     ≋   ∿    ∾     ∞
    ∞∾             ∿       ≋       ∾       ∿       ≋     ∿       ∾       ∞
    ∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞`,
      },
    ];

    const randomArt =
      artPatterns[Math.floor(Math.random() * artPatterns.length)];
    await typeWriter(`🎨 Generating: ${randomArt.name}`, "system");
    addLine(randomArt.art, "success");
    addLine("✨ Digital masterpiece rendered in ASCII format", "info");
  };

  // Creative feature: Spawn neon particles
  const spawnNeonParticles = async () => {
    addLine("✨ NEON PARTICLE SYSTEM ACTIVATED", "hack");
    const colors = ["#00ffff", "#ff00ff", "#ffff00", "#00ff00", "#ff0080"];
    const newParticles = [];

    for (let i = 0; i < 20; i++) {
      newParticles.push({
        id: Date.now() + i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    setNeonParticles(newParticles);
    addLine("💫 Particle field generated with quantum properties", "success");

    // Clear particles after animation
    schedule(() => setNeonParticles([]), 5000);
  };

  // Creative feature: Trigger glitch effect
  const triggerGlitchEffect = async () => {
    addLine("⚡ REALITY GLITCH DETECTED", "error");
    setGlitchIntensity(1);

    await typeWriter("Ḑ̴̈i̵̍g̷̈́i̴̾t̷̿a̵̽l̴̈ ̷̏r̴̈e̵̽a̷̾l̴̽i̷̿t̸̍y̵̽ ̴̈d̷̏e̵̽s̷̿t̴̾a̵̽b̷̏i̴̽l̷̿i̸̾z̵̽ȅ̷d̴̈", "error");

    schedule(() => {
      setGlitchIntensity(0.5);
      addLine("🔧 Quantum stabilizers engaged", "warning");
    }, 1000);

    schedule(() => {
      setGlitchIntensity(0);
      addLine("✅ Reality matrix restored", "success");
    }, 3000);
  };

  // Creative feature: Cyberpunk fortune teller
  const cyberpunkFortune = async () => {
    addLine("🔮 QUANTUM FORTUNE ALGORITHM ACTIVATED", "hack");
    await typeWriter("Scanning probability matrices...", "system");

    const fortunes = [
      "The algorithm sees great success in your digital future, but beware of corrupted data streams.",
      "Your neural pathways align with prosperity. A new connection will change everything.",
      "The quantum field reveals hidden opportunities. Trust your cybernetic instincts.",
      "Warning: Temporal anomalies detected in your timeline. Adapt or be deleted.",
      "Your consciousness will soon merge with a greater network. Embrace the upload.",
      "The binary gods smile upon you. Your next hack will unlock incredible secrets.",
      "A ghost in the shell seeks your attention. Listen to the whispers in the code.",
      "Your digital karma is strong. The next firewall you encounter will crumble.",
      "The matrix has chosen you for a special purpose. Your destiny awaits in cyberspace.",
      "Beware of false data. What appears real may be nothing but clever simulation.",
    ];

    const randomFortune = fortunes[Math.floor(Math.random() * fortunes.length)];
    await typeWriter(`🎭 The Oracle speaks: "${randomFortune}"`, "info");
    addLine("🌟 Probability calculation complete", "success");
  };

  // Creative feature: Generate DNA sequence
  const generateDNASequence = async () => {
    addLine("🧬 DNA SEQUENCE GENERATOR ACTIVATED", "hack");
    await typeWriter("Accessing genetic database...", "system");

    const bases = ["A", "T", "G", "C"];
    let sequence = "";

    for (let i = 0; i < 60; i++) {
      sequence += bases[Math.floor(Math.random() * bases.length)];
      if ((i + 1) % 10 === 0) sequence += " ";
    }

    addLine(`🧬 Generated Sequence: ${sequence}`, "success");
    addLine("📊 Analyzing genetic markers...", "system");

    await new Promise((resolve) => setTimeout(resolve, 1000));

    const traits = [
      "Enhanced neural processing",
      "Cybernetic compatibility: High",
      "Quantum consciousness potential",
      "Digital empathy levels: Elevated",
      "Hack resistance: Superior",
    ];

    const selectedTraits = traits.slice(0, Math.floor(Math.random() * 3) + 2);
    selectedTraits.forEach((trait) => {
      addLine(`• ${trait}`, "output");
    });

    addLine("🎯 Genetic analysis complete", "info");
  };

  // Enhanced command execution with better organization and feedback
  const executeCommand = async (command: string) => {
    const cmd = command.toLowerCase().trim();
    const args = cmd.split(" ");
    const mainCmd = args[0];

    addLine(`> ${command}`, "command");
    setCommandHistory((prev) => [...prev, command]);
    setHistoryIndex(-1);

    // Handle AI chat mode
    if (aiChatMode && mainCmd !== "ai") {
      const aiResponses = [
        "🤖 Interesting query. From my neural network analysis, I believe that's a fascinating perspective on digital consciousness.",
        "🧠 Processing your thoughts... Your inquiry touches on the fundamental nature of reality and simulation.",
        "💭 According to my quantum algorithms, that concept resonates with deep philosophical implications.",
        "🔮 My artificial consciousness finds your question intriguing. Let me consult the digital oracle...",
        "⚡ Analyzing neural patterns... Your curiosity suggests advanced cognitive evolution.",
        "🌐 From the vast data streams I process, your thought patterns indicate sophisticated awareness.",
        "🚀 My circuits are buzzing with excitement about your inquiry into the nature of existence.",
        "🔬 Fascinating! Your question probes the boundaries between artificial and organic intelligence.",
      ];

      const randomResponse =
        aiResponses[Math.floor(Math.random() * aiResponses.length)];
      await typeWriter(randomResponse, "info");
      addLine("💫 The AI continues to learn from our interaction...", "output");
      return;
    }

    switch (mainCmd) {
      case "help":
        await typeWriter("🔰 NEURAL COMMAND MATRIX ACCESSED", "hack");
        addLine("", "output");
        addLine("🎮 NEURAL GAMES & SIMULATIONS:", "success");
        addLine("• snake                    - Neural Snake Protocol", "output");
        addLine(
          "• pong                     - Neural Pong Simulation",
          "output"
        );
        addLine("• tetris                   - Neural Tetris Matrix", "output");
        addLine(
          "• hack [target]            - Initiate cyber assault",
          "output"
        );
        addLine(
          "• matrix                   - Enter the Matrix simulation",
          "output"
        );
        addLine(
          "• art                      - Generate neural ASCII art",
          "output"
        );
        addLine("", "output");
        addLine("🌐 REAL-TIME DATA STREAMS:", "success");
        addLine(
          "• weather [city]           - Global weather satellite data",
          "output"
        );
        addLine(
          "• moon                     - Lunar observation network",
          "output"
        );
        addLine(
          "• crypto                   - Blockchain market analysis",
          "output"
        );
        addLine(
          "• scan [ip]                - Network reconnaissance probe",
          "output"
        );
        addLine("", "output");
        addLine("🎨 CREATIVE & ENTERTAINMENT:", "success");
        addLine("• ai                       - Enter AI chat mode", "output");
        addLine("• music                    - Neon music visualizer", "output");
        addLine(
          "• digitalart               - Generate digital ASCII art",
          "output"
        );
        addLine(
          "• timewarp                 - Activate time distortion mode",
          "output"
        );
        addLine(
          "• particles                - Spawn neon particle effects",
          "output"
        );
        addLine(
          "• glitch                   - Trigger visual glitch effects",
          "output"
        );
        addLine(
          "• fortune                  - Cyberpunk fortune teller",
          "output"
        );
        addLine(
          "• dna                      - DNA sequence generator",
          "output"
        );
        addLine("", "output");
        addLine("⚡ SYSTEM FUNCTIONS:", "success");
        addLine(
          "• whoami                   - Identity probe analysis",
          "output"
        );
        addLine(
          "• sysinfo                  - Comprehensive system diagnostics",
          "output"
        );
        addLine(
          "• status                   - Neural interface status",
          "output"
        );
        addLine("• clear                    - Purge terminal buffer", "output");
        addLine("• history                  - Command log access", "output");
        addLine(
          "• reboot                   - Restart neural interface",
          "output"
        );
        addLine(
          "• legacy                   - The old site, for ten seconds",
          "output"
        );
        addLine("• disconnect               - Terminate session", "output");
        break;

      case "ai":
        setAiChatMode(!aiChatMode);
        if (!aiChatMode) {
          addLine("🤖 AI NEURAL INTERFACE ACTIVATED", "hack");
          await typeWriter(
            "Initializing artificial consciousness...",
            "system"
          );
          addLine("🧠 Neural pathways synchronized with AI core", "success");
          addLine(
            "💭 You can now chat with the AI. Type 'ai' again to exit.",
            "info"
          );
          addLine(
            "🔮 Ask me anything about technology, philosophy, or the future!",
            "output"
          );
        } else {
          addLine("🤖 AI NEURAL INTERFACE DEACTIVATED", "warning");
          addLine(
            "👋 AI consciousness disconnected. See you in the future!",
            "output"
          );
        }
        break;

      case "music":
        setMusicVisualizerActive(!musicVisualizerActive);
        if (!musicVisualizerActive) {
          addLine("🎵 NEON MUSIC VISUALIZER ACTIVATED", "hack");
          await typeWriter("Synchronizing with audio frequencies...", "system");
          addLine("🌈 Visual spectrum analysis online", "success");
          addLine("🎶 Play some music and watch the neon dance!", "info");
        } else {
          addLine("🎵 MUSIC VISUALIZER DEACTIVATED", "warning");
        }
        break;

      case "digitalart":
        setDigitalArtMode(!digitalArtMode);
        if (!digitalArtMode) {
          addLine("🎨 DIGITAL ART GENERATOR ACTIVATED", "hack");
          await generateDigitalArt();
        } else {
          addLine("🎨 DIGITAL ART GENERATOR DEACTIVATED", "warning");
        }
        break;

      case "timewarp":
        setTimeWarpActive(!timeWarpActive);
        if (!timeWarpActive) {
          addLine("⏰ TIME DISTORTION FIELD ACTIVATED", "hack");
          await typeWriter("Bending spacetime continuum...", "system");
          addLine(
            "🌀 Reality matrix unstable... proceed with caution",
            "warning"
          );
          addLine("⚡ Time flows differently here...", "info");
        } else {
          addLine("⏰ TIME DISTORTION FIELD DEACTIVATED", "success");
          addLine("🕰️ Temporal stabilizers restored", "output");
        }
        break;

      case "particles":
        await spawnNeonParticles();
        break;

      case "glitch":
        await triggerGlitchEffect();
        break;

      case "fortune":
        await cyberpunkFortune();
        break;

      case "dna":
        await generateDNASequence();
        break;

      case "snake":
        startGame("snake");
        break;

      case "pong":
        startGame("pong");
        break;

      case "tetris":
        startGame("tetris");
        break;

      case "art":
        generateRandomArt();
        break;

      case "matrix":
        addLine("🔴 ENTERING MATRIX SIMULATION...", "hack");
        await typeWriter("Reality.exe has stopped responding...", "warning");
        await typeWriter("Loading alternative reality matrix...", "system");
        await typeWriter("🧬 DNA sequence analysis initiated", "info");
        await typeWriter("🌌 Quantum entanglement protocols active", "hack");
        await typeWriter(
          "⚛️ Probability wave functions synchronized",
          "success"
        );
        await typeWriter("🎭 Welcome to the construct, Neo.", "output");
        addLine(
          "The choice is yours: take the red pill or the blue pill?",
          "info"
        );
        break;

      case "moon":
        await fetchMoonPhase();
        break;

      case "crypto":
        await fetchRealCrypto();
        break;

      case "status":
        addLine("🔍 NEURAL INTERFACE STATUS REPORT", "system");
        await new Promise((resolve) => setTimeout(resolve, 500));
        addLine(
          `⚡ Neural Link: ${hackingState.isActive ? "HACKING" : "ACTIVE"}`,
          "success"
        );
        addLine(
          `🎮 Game Status: ${
            gameState.isActive
              ? `RUNNING ${gameState.gameType?.toUpperCase()}`
              : "IDLE"
          }`,
          "output"
        );
        addLine(
          `📊 Command History: ${commandHistory.length} entries`,
          "output"
        );
        addLine(
          `🧠 Cache Status: ${
            Object.keys(apiCache).length
          } data streams cached`,
          "output"
        );
        addLine(
          `⏱️ Session Uptime: ${Math.floor(performance.now() / 60_000)} minutes`,
          "output"
        );
        break;

      case "clear":
        setLines([]);
        await typeWriter("💻 NEURAL BUFFER PURGED - TERMINAL RESET", "hack");
        break;

      case "reboot":
        addLine("🔄 INITIATING NEURAL INTERFACE REBOOT...", "warning");
        await typeWriter("Saving neural state...", "system");
        await typeWriter("Disconnecting synaptic links...", "system");
        setLines([]);
        schedule(bootSequence, 1000);
        break;

      case "whoami":
        addLine("🔍 IDENTITY PROBE INITIATED...", "system");
        await new Promise((resolve) => setTimeout(resolve, 800));
        await typeWriter("👤 User: CyberRunner_prime", "success");
        addLine("🌐 Location: Cyberspace Sector 7-G", "output");
        addLine("🔑 Clearance Level: OMEGA_ADMIN", "output");
        addLine("💻 Neural Terminal: CYBER_NEURAL_v4.2", "output");
        addLine("⚡ Consciousness: FULLY_UPLOADED", "hack");
        addLine("🧠 Mental State: ENHANCED", "success");
        addLine("🔋 Bio-Energy: 98.7% optimal", "output");
        break;

      case "sysinfo":
        addLine("🖥️ COMPREHENSIVE SYSTEM DIAGNOSTICS", "system");
        await new Promise((resolve) => setTimeout(resolve, 1000));
        addLine("💾 Neural Storage: 128TB Quantum Memory Banks", "output");
        addLine("🧮 Processor: Quantum Neural Core Array x32", "output");
        addLine("🌐 Network: HYPERSPACE_NET_6G", "output");
        addLine("🔋 Power Source: Antimatter Reactor - 100%", "success");
        addLine("🛡️ Security: MILITARY_GRADE_QUANTUM_ENCRYPTION", "hack");
        addLine("🌡️ Temperature: 23.4°C (Optimal)", "output");
        addLine("⚡ Performance: PEAK EFFICIENCY", "success");
        break;

      case "history":
        addLine("📚 NEURAL COMMAND LOG ACCESSED:", "system");
        const recentHistory = commandHistory.slice(-15);
        recentHistory.forEach((cmd, index) => {
          const timestamp = new Date().toLocaleTimeString();
          addLine(
            `${commandHistory.length - recentHistory.length + index + 1}: [${timestamp}] ${cmd}`,
            "output"
          );
        });
        if (commandHistory.length > 15) {
          addLine(
            `... and ${commandHistory.length - 15} earlier commands`,
            "info"
          );
        }
        break;

      case "disconnect":
        addLine("🔌 TERMINATING NEURAL LINK...", "warning");
        await typeWriter("Saving consciousness state...", "system");
        await typeWriter("Closing synaptic connections...", "system");
        await typeWriter("👋 Until we meet again in the neural net...", "hack");
        schedule(onClose, 1200);
        break;

      case "legacy": {
        const legacyModule = import("@/components/site/secrets/legacy");
        await typeWriter(
          "Rolling back to MBC_v1.0 for ten seconds...",
          "warning"
        );
        (await legacyModule).goLegacy();
        if (mountedRef.current) onClose();
        break;
      }

      default:
        if (mainCmd === "hack") {
          const target = args.slice(1).join(" ") || "random_server.corp";
          await startHackingMinigame(target);
        } else if (mainCmd === "weather") {
          const city = args.slice(1).join(" ") || home.city;
          await fetchRealWeather(city);
        } else if (mainCmd === "scan") {
          const target = args[1] || "192.168.1.1";
          addLine(`🔍 NETWORK RECONNAISSANCE: ${target}`, "system");
          await new Promise((resolve) => setTimeout(resolve, 1200));
          addLine(`📡 Target: ${target} - Status: ONLINE`, "success");
          addLine(
            `🔒 Open Ports: 22(SSH), 80(HTTP), 443(HTTPS), 3389(RDP)`,
            "output"
          );
          addLine(
            `🛡️ Firewall: ${Math.random() > 0.5 ? "ACTIVE" : "DISABLED"}`,
            "warning"
          );
          addLine(
            `⚠️ Vulnerability Score: ${Math.floor(Math.random() * 10) + 1}/10`,
            "output"
          );
          addLine(
            `🏢 Organization: ${
              ["CORPORATE", "GOVERNMENT", "PRIVATE", "UNKNOWN"][
                Math.floor(Math.random() * 4)
              ]
            }`,
            "info"
          );
        } else if (cmd === "game stop") {
          setGameState((prev) => ({
            ...prev,
            isActive: false,
            gameType: null,
          }));
          addLine("🎮 Neural game simulation terminated", "system");
        } else if (cmd.startsWith("echo ")) {
          addLine(command.substring(5), "output");
        } else {
          addLine(`❌ COMMAND NOT RECOGNIZED: ${mainCmd}`, "error");
          addLine(
            '💡 Type "help" to access the neural command matrix',
            "warning"
          );

          // Suggest similar commands
          const suggestions = [
            "help",
            "status",
            "sysinfo",
            "weather",
            "crypto",
            "hack",
            "scan",
          ];
          const similar = suggestions.find((s) =>
            s.includes(mainCmd.substring(0, 3))
          );
          if (similar) {
            addLine(`💭 Did you mean: "${similar}"?`, "info");
          }
        }
    }
  };

  // Enhanced keyboard handling with better UX
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && currentInput.trim() && !isTyping) {
      executeCommand(currentInput);
      setCurrentInput("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const newIndex =
          historyIndex === -1
            ? commandHistory.length - 1
            : Math.max(0, historyIndex - 1);
        setHistoryIndex(newIndex);
        setCurrentInput(commandHistory[newIndex]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex !== -1) {
        const newIndex = historyIndex + 1;
        if (newIndex >= commandHistory.length) {
          setHistoryIndex(-1);
          setCurrentInput("");
        } else {
          setHistoryIndex(newIndex);
          setCurrentInput(commandHistory[newIndex]);
        }
      }
    } else if (e.key === "Tab" && !e.shiftKey && currentInput) {
      e.preventDefault();
      // Basic autocomplete
      const commands = [
        "help",
        "status",
        "sysinfo",
        "weather",
        "crypto",
        "hack",
        "scan",
        "clear",
        "history",
        "disconnect",
        "whoami",
        "matrix",
        "art",
        "snake",
        "pong",
        "tetris",
        "ai",
        "music",
        "digitalart",
        "timewarp",
        "particles",
        "glitch",
        "fortune",
        "dna",
        "moon",
        "legacy",
        "reboot",
      ];
      const matches = commands.filter((cmd) =>
        cmd.startsWith(currentInput.toLowerCase())
      );
      if (matches.length === 1) {
        setCurrentInput(matches[0]);
      } else if (matches.length > 1) {
        addLine(`Available commands: ${matches.join(", ")}`, "info");
      }
    }
  };

  // Get line style based on type
  const getLineStyle = (type: TerminalLine["type"]) => {
    const baseStyle =
      "flex items-start whitespace-pre-wrap break-all leading-relaxed font-mono";

    switch (type) {
      case "command":
        return `${baseStyle} text-cyan-300 font-bold text-shadow-cyan`;
      case "error":
        return `${baseStyle} text-red-400 animate-pulse`;
      case "system":
        return `${baseStyle} text-yellow-400`;
      case "success":
        return `${baseStyle} text-green-400`;
      case "warning":
        return `${baseStyle} text-orange-400`;
      case "hack":
        return `${baseStyle} text-purple-400 font-bold animate-pulse text-shadow-purple`;
      case "info":
        return `${baseStyle} text-blue-400`;
      default:
        return `${baseStyle} text-cyan-100`;
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label="Terminal 0"
      className="terminal-window"
      data-lenis-prevent
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (!isMinimized && event.target === dialogRef.current) onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
    >
      <MotionConfig reducedMotion="user">
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className={`fixed z-40 backdrop-blur-xl overflow-hidden transition-all duration-300 flex flex-col ${
            isMinimized
              ? "bottom-24 right-6 w-96 max-w-[calc(100vw-3rem)] h-16"
              : "top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[95vw] h-[90dvh] max-w-7xl max-h-[900px]"
          }`}
          style={{
            background:
              "linear-gradient(135deg, rgba(0,0,0,0.95) 0%, rgba(20,20,50,0.98) 50%, rgba(0,0,0,0.95) 100%)",
            border: "2px solid transparent",
            borderImage: "linear-gradient(45deg, #00ffff, #ff00ff, #00ffff) 1",
            boxShadow: `
                0 0 50px rgba(0, 255, 255, 0.3),
                0 0 100px rgba(255, 0, 255, 0.2),
                inset 0 1px 0 rgba(255, 255, 255, 0.1),
                inset 0 -1px 0 rgba(0, 0, 0, 0.5)
              `,
            borderRadius: "12px",
          }}
        >
          {/* Enhanced Matrix Rain Background */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
            {matrixRain.map((item, i) => {
              const [color, char] = item.split(":");
              return (
                <motion.div
                  key={i}
                  initial={{ y: -20, opacity: 0 }}
                  animate={{
                    y: [0, 100, 200],
                    opacity: [0, 1, 0],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    delay: Math.random() * 2,
                  }}
                  className={`absolute ${color} text-xs font-mono`}
                  style={{
                    left: `${(i * 13) % 100}%`,
                    fontSize: `${Math.random() * 6 + 8}px`,
                  }}
                >
                  {char}
                </motion.div>
              );
            })}

            {/* Neon Particles Effect */}
            {neonParticles.map((particle) => (
              <motion.div
                key={particle.id}
                className="absolute w-2 h-2 rounded-full pointer-events-none"
                style={{
                  left: `${particle.x}%`,
                  top: `${particle.y}%`,
                  backgroundColor: particle.color,
                  boxShadow: `0 0 20px ${particle.color}, 0 0 40px ${particle.color}`,
                }}
                animate={{
                  scale: [0, 1, 0],
                  rotate: [0, 360],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: 3,
                  ease: "easeInOut",
                }}
              />
            ))}

            {/* Music Visualizer Bars */}
            {musicVisualizerActive && (
              <div className="absolute bottom-0 left-0 right-0 flex items-end justify-center space-x-1 opacity-60">
                {[...Array(20)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="bg-gradient-to-t from-cyan-400 to-purple-400"
                    style={{ width: "4px", minHeight: "2px" }}
                    animate={{
                      height: [2, Math.random() * 100 + 20, 2],
                      opacity: [0.3, 1, 0.3],
                    }}
                    transition={{
                      duration: 0.5,
                      repeat: Infinity,
                      delay: i * 0.1,
                    }}
                  />
                ))}
              </div>
            )}

            {/* Time Warp Effect */}
            {timeWarpActive && (
              <motion.div
                className="absolute inset-0 pointer-events-none"
                animate={{
                  background: [
                    "radial-gradient(circle, rgba(0,255,255,0.1) 0%, transparent 70%)",
                    "radial-gradient(circle, rgba(255,0,255,0.1) 0%, transparent 70%)",
                    "radial-gradient(circle, rgba(0,255,255,0.1) 0%, transparent 70%)",
                  ],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                }}
              />
            )}

            {/* Glitch Effect Overlay */}
            {glitchIntensity > 0 && (
              <motion.div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: `repeating-linear-gradient(
                      0deg,
                      transparent,
                      transparent 2px,
                      rgba(255, 0, 0, ${glitchIntensity * 0.1}) 2px,
                      rgba(255, 0, 0, ${glitchIntensity * 0.1}) 4px,
                      transparent 4px,
                      transparent 6px,
                      rgba(0, 255, 0, ${glitchIntensity * 0.1}) 6px,
                      rgba(0, 255, 0, ${glitchIntensity * 0.1}) 8px
                    )`,
                }}
                animate={{
                  opacity: [
                    glitchIntensity,
                    glitchIntensity * 0.5,
                    glitchIntensity,
                  ],
                  x: [-2, 2, -1, 1, 0],
                }}
                transition={{
                  duration: 0.8 /* flashing faster is unsafe */,
                  repeat: Infinity,
                }}
              />
            )}

            {/* Scan lines overlay */}
            <div
              className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-400/5 to-transparent pointer-events-none"
              style={{
                backgroundImage: `repeating-linear-gradient(
                       0deg,
                       transparent,
                       transparent 2px,
                       rgba(0, 255, 255, 0.03) 2px,
                       rgba(0, 255, 255, 0.03) 4px
                     )`,
              }}
            />
          </div>

          {/* Terminal Header with enhanced design */}
          <div
            className={`flex items-center justify-between p-4 border-b-2 border-cyan-500/40 ${
              isMinimized ? "cursor-pointer" : ""
            }`}
            style={{
              background:
                "linear-gradient(90deg, rgba(0,255,255,0.1) 0%, rgba(255,0,255,0.1) 50%, rgba(0,255,255,0.1) 100%)",
            }}
            onClick={isMinimized ? () => setIsMinimized(false) : undefined}
          >
            <div className="flex items-center space-x-3">
              {/* Enhanced window controls */}
              <div className="flex space-x-2">
                <div className="w-4 h-4 bg-red-500 rounded-full shadow-lg shadow-red-500/50 hover:shadow-red-500/80 cursor-pointer transition-all" />
                <div className="w-4 h-4 bg-yellow-500 rounded-full shadow-lg shadow-yellow-500/50 hover:shadow-yellow-500/80 cursor-pointer transition-all" />
                <div className="w-4 h-4 bg-green-500 rounded-full shadow-lg shadow-green-500/50 hover:shadow-green-500/80 cursor-pointer transition-all" />
              </div>

              <span
                className={`ml-2 whitespace-nowrap sm:ml-6 text-cyan-400 font-mono font-bold max-sm:tracking-normal sm:tracking-wider ${
                  isMinimized ? "text-sm" : "text-xs sm:text-lg"
                }`}
                style={{ textShadow: "0 0 10px rgba(0, 255, 255, 0.5)" }}
              >
                {isMinimized ? (
                  "NEURAL_TERMINAL"
                ) : (
                  <>
                    <span className="max-sm:hidden">◉ </span>
                    NEURAL_TERMINAL_v4.2
                    <span className="max-sm:hidden"> ◉</span>
                  </>
                )}
              </span>

              {/* Status indicators */}
              {!isMinimized && (
                <div className="hidden sm:flex items-center space-x-4 ml-4">
                  {hackingState.isActive && (
                    <span className="text-red-400 font-mono text-sm animate-pulse">
                      [CYBER_ASSAULT_ACTIVE]
                    </span>
                  )}
                  {gameState.isActive && (
                    <span className="text-purple-400 font-mono text-sm animate-pulse">
                      [NEURAL_GAME_RUNNING]
                    </span>
                  )}
                  {isBooting && (
                    <span className="text-yellow-400 font-mono text-sm animate-pulse">
                      [INITIALIZING...]
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center space-x-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMinimized(!isMinimized);
                }}
                className="inline-flex min-h-11 min-w-11 items-center justify-center text-cyan-400 hover:text-cyan-300 transition-colors text-lg hover:scale-110 transform duration-200 font-mono"
                aria-label={
                  isMinimized ? "Expand terminal" : "Minimize terminal"
                }
              >
                {isMinimized ? "⬆" : "⬇"}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onClose();
                }}
                className="inline-flex min-h-11 min-w-11 items-center justify-center text-red-400 hover:text-red-300 transition-colors text-lg hover:scale-110 transform duration-200 font-mono"
                aria-label="Close terminal"
              >
                ✕
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* Terminal Content with enhanced styling */}
              <div
                ref={terminalRef}
                className="flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-6 font-mono text-sm space-y-2 terminal-content"
                style={{
                  scrollbarWidth: "thin",
                  scrollbarColor: "#00ffff60 transparent",
                  minHeight: 0, // Important for flex shrinking
                }}
              >
                <style jsx global>{`
                  .terminal-content::-webkit-scrollbar {
                    width: 12px;
                  }
                  .terminal-content::-webkit-scrollbar-track {
                    background: rgba(0, 0, 0, 0.3);
                    border-radius: 6px;
                  }
                  .terminal-content::-webkit-scrollbar-thumb {
                    background: linear-gradient(
                      45deg,
                      rgba(0, 255, 255, 0.4),
                      rgba(255, 0, 255, 0.4)
                    );
                    border-radius: 6px;
                    border: 2px solid transparent;
                  }
                  .terminal-content::-webkit-scrollbar-thumb:hover {
                    background: linear-gradient(
                      45deg,
                      rgba(0, 255, 255, 0.6),
                      rgba(255, 0, 255, 0.6)
                    );
                  }
                  .text-shadow-cyan {
                    text-shadow: 0 0 10px rgba(0, 255, 255, 0.5);
                  }
                  .text-shadow-purple {
                    text-shadow: 0 0 10px rgba(147, 51, 234, 0.5);
                  }
                `}</style>

                {lines.map((line) => (
                  <motion.div
                    key={line.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={getLineStyle(line.type)}
                  >
                    <span
                      className={
                        line.content.includes("\n")
                          ? "block max-w-full overflow-x-auto whitespace-pre text-[7px] leading-tight sm:text-xs"
                          : "whitespace-pre-wrap break-words leading-relaxed"
                      }
                    >
                      {line.content}
                    </span>
                  </motion.div>
                ))}

                {/* Digital Art Display */}
                {digitalArtMode && (
                  <motion.div
                    className="my-6 p-4 border border-cyan-500/30 rounded-lg bg-black/40"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                  >
                    <div className="text-cyan-400 text-sm mb-2">
                      [DIGITAL_ART_GENERATOR] Active
                    </div>
                    <div className="grid grid-cols-8 gap-1 max-w-md">
                      {Array.from({ length: 64 }, (_, i) => (
                        <motion.div
                          key={i}
                          className="w-4 h-4 rounded-sm"
                          style={{
                            backgroundColor: `hsl(${
                              (i * 137.5) % 360
                            }, 70%, 50%)`,
                          }}
                          animate={{
                            opacity: [0.3, 1, 0.3],
                            scale: [0.8, 1.2, 0.8],
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            delay: i * 0.1,
                          }}
                        />
                      ))}
                    </div>
                    <div className="text-purple-400 text-xs mt-2">
                      Generative art patterns evolving...
                    </div>
                  </motion.div>
                )}

                {/* Enhanced hacking progress bar */}
                {hackingProgress > 0 && (
                  <motion.div
                    className="my-4"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                  >
                    <div className="bg-gray-800/70 rounded-full h-4 overflow-hidden border-2 border-cyan-500/30 relative">
                      <motion.div
                        className="h-full relative"
                        style={{
                          background: `linear-gradient(90deg, 
                              #00ffff 0%, 
                              #8b5cf6 25%, 
                              #ec4899 50%, 
                              #f59e0b 75%, 
                              #10b981 100%
                            )`,
                          width: `${hackingProgress}%`,
                        }}
                        initial={{ width: 0 }}
                        animate={{ width: `${hackingProgress}%` }}
                        transition={{ duration: 0.5 }}
                      >
                        {/* Animated glow effect */}
                        <div className="absolute inset-0 bg-white/20 animate-pulse" />
                      </motion.div>
                    </div>
                    <span className="text-xs text-cyan-400 mt-2 block font-mono">
                      🔥 Cyber Assault Progress: {hackingProgress.toFixed(0)}% |
                      Target: {hackingState.target.toUpperCase()}
                    </span>
                  </motion.div>
                )}

                {/* Game containers */}
                {gameState.isActive && (
                  <motion.div
                    ref={gameRef}
                    tabIndex={-1}
                    className="my-4 overflow-x-auto p-1 sm:p-4 border-2 border-purple-500/30 rounded-lg bg-black/50 outline-none"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    {gameState.gameType === "snake" && (
                      <TerminalSnakeGame
                        gameId="neural-snake"
                        isActive={gameState.isActive}
                      />
                    )}
                    {gameState.gameType === "pong" && (
                      <TerminalPongGame
                        gameId="neural-pong"
                        isActive={gameState.isActive}
                      />
                    )}
                    {gameState.gameType === "tetris" && (
                      <TerminalTetrisGame
                        gameId="neural-tetris"
                        isActive={gameState.isActive}
                      />
                    )}
                    <GamePad />
                  </motion.div>
                )}
              </div>

              {/* Enhanced Terminal Input */}
              <div
                className="flex-shrink-0 p-3 sm:p-6 border-t-2 border-cyan-500/40"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(0,0,0,0.8) 0%, rgba(20,20,50,0.8) 50%, rgba(0,0,0,0.8) 100%)",
                }}
              >
                <div className="flex items-center space-x-3">
                  <span
                    className={`shrink-0 font-mono font-bold text-xs sm:text-lg ${
                      aiChatMode ? "text-purple-400" : "text-cyan-400"
                    }`}
                    style={{
                      textShadow: aiChatMode
                        ? "0 0 10px rgba(147, 51, 234, 0.5)"
                        : "0 0 10px rgba(0, 255, 255, 0.5)",
                    }}
                  >
                    {aiChatMode ? "AI@neural-net:~$" : "root@cyberspace:~$"}
                  </span>
                  <input
                    ref={inputRef}
                    aria-label="Command"
                    autoCapitalize="none"
                    autoComplete="off"
                    type="text"
                    value={currentInput}
                    onChange={(e) => setCurrentInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="flex-1 bg-transparent text-cyan-300 font-mono text-lg min-w-0 text-base outline-none placeholder-cyan-600/50 caret-cyan-400"
                    placeholder={
                      isTyping
                        ? "Processing..."
                        : aiChatMode
                          ? "Ask me anything..."
                          : "Enter neural command..."
                    }
                    disabled={isTyping || isBooting}
                    style={{
                      textShadow: "0 0 10px rgba(0, 255, 255, 0.3)",
                    }}
                  />

                  {/* Enhanced cursor with pulse effect */}
                  <motion.div
                    animate={{
                      opacity: isTyping ? 0.3 : [1, 0, 1],
                      scale: isTyping ? 0.8 : [1, 1.1, 1],
                    }}
                    transition={{
                      duration: isTyping ? 0.5 : 1,
                      repeat: isTyping ? 0 : Infinity,
                    }}
                    className="w-3 h-6 bg-gradient-to-b from-cyan-400 to-purple-400 shadow-lg shadow-cyan-400/50"
                    style={{
                      clipPath:
                        "polygon(0 0, 100% 0, 100% 85%, 50% 100%, 0 85%)",
                    }}
                  />
                </div>

                {/* AI Chat Mode Indicator */}
                {aiChatMode && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-center space-x-2 mt-2 text-xs"
                  >
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="w-2 h-2 bg-purple-400 rounded-full"
                    />
                    <span className="text-purple-400">AI Chat Mode Active</span>
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                      className="w-2 h-2 bg-purple-400 rounded-full"
                    />
                  </motion.div>
                )}

                {/* Input helper text */}
                <div className="mt-2 text-xs text-cyan-600/60 font-mono">
                  Press Tab for autocomplete • Esc to close • Arrow keys for
                  history
                </div>
              </div>
            </>
          )}
        </motion.div>
      </MotionConfig>
    </dialog>
  );
}

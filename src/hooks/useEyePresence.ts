import { useEffect, useRef, useState } from "react";

interface UseEyePresenceOptions {
  enabled: boolean;
  useWebcam: boolean;
  simulatedAway: boolean;
  pauseDelaySec: number;
}

export interface EyePresenceResult {
  viewerPresent: boolean;
  webcamActive: boolean;
  webcamError: string | null;
  videoRef: React.RefObject<HTMLVideoElement | null>;
}

/**
 * Local-only viewer presence & gaze attention monitor.
 * Uses optional getUserMedia + offscreen center-frame luminance/motion check
 * plus document visibility so no video frames ever leave the browser.
 */
export function useEyePresence({
  enabled,
  useWebcam,
  simulatedAway,
  pauseDelaySec,
}: UseEyePresenceOptions): EyePresenceResult {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [viewerPresent, setViewerPresent] = useState(true);
  const [webcamActive, setWebcamActive] = useState(false);
  const [webcamError, setWebcamError] = useState<string | null>(null);
  const [camPresenceRaw, setCamPresenceRaw] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const prevFrameRef = useRef<Uint8ClampedArray | null>(null);
  const lastMotionRef = useRef<number>(Date.now());
  const delayTimerRef = useRef<number | null>(null);

  // Track browser tab visibility as a natural look-away signal
  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Optional local webcam presence heuristic
  useEffect(() => {
    if (!enabled || !useWebcam) {
      setWebcamActive(false);
      setWebcamError(null);
      setCamPresenceRaw(true);
      return;
    }

    let cancelled = false;
    let stream: MediaStream | null = null;
    let intervalId: number | null = null;
    const canvas = document.createElement("canvas");
    canvas.width = 48;
    canvas.height = 36;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    async function startCamera() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error("Camera unavailable in this browser");
        }
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 160, height: 120, facingMode: "user" },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => undefined);
        }
        setWebcamActive(true);
        setWebcamError(null);
        lastMotionRef.current = Date.now();

        intervalId = window.setInterval(() => {
          if (!ctx || !videoRef.current || videoRef.current.readyState < 2) return;
          ctx.drawImage(videoRef.current, 0, 0, 48, 36);
          const frame = ctx.getImageData(12, 6, 24, 24).data;
          let sumLuma = 0;
          let diffSum = 0;

          for (let i = 0; i < frame.length; i += 4) {
            const luma = frame[i] * 0.299 + frame[i + 1] * 0.587 + frame[i + 2] * 0.114;
            sumLuma += luma;
            if (prevFrameRef.current) {
              const prevLuma =
                prevFrameRef.current[i] * 0.299 +
                prevFrameRef.current[i + 1] * 0.587 +
                prevFrameRef.current[i + 2] * 0.114;
              diffSum += Math.abs(luma - prevLuma);
            }
          }
          prevFrameRef.current = new Uint8ClampedArray(frame);

          const pixelCount = frame.length / 4;
          const avgLuma = sumLuma / pixelCount;
          const avgDiff = diffSum / pixelCount;

          // If covered/completely dark -> no viewer; if subtle face presence motion or stable bright subject
          if (avgLuma < 14) {
            setCamPresenceRaw(false);
          } else {
            if (avgDiff > 2.2) {
              lastMotionRef.current = Date.now();
            }
            const staleMs = Date.now() - lastMotionRef.current;
            setCamPresenceRaw(staleMs < 15000);
          }
        }, 450);
      } catch (err) {
        if (!cancelled) {
          setWebcamActive(false);
          setWebcamError(err instanceof Error ? err.message : "Camera access declined");
          setCamPresenceRaw(true);
        }
      }
    }

    void startCamera();

    return () => {
      cancelled = true;
      if (intervalId !== null) window.clearInterval(intervalId);
      if (stream) stream.getTracks().forEach((t) => t.stop());
      setWebcamActive(false);
    };
  }, [enabled, useWebcam]);

  // Apply configured pause delay before declaring away; resume immediately when eyes return
  useEffect(() => {
    if (!enabled) {
      setViewerPresent(true);
      return;
    }

    const rawPresent = !simulatedAway && tabVisible && (!useWebcam || !webcamActive || camPresenceRaw);

    if (delayTimerRef.current !== null) {
      window.clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }

    if (rawPresent) {
      setViewerPresent(true);
    } else {
      delayTimerRef.current = window.setTimeout(() => {
        setViewerPresent(false);
      }, pauseDelaySec * 1000);
    }

    return () => {
      if (delayTimerRef.current !== null) {
        window.clearTimeout(delayTimerRef.current);
      }
    };
  }, [enabled, simulatedAway, tabVisible, useWebcam, webcamActive, camPresenceRaw, pauseDelaySec]);

  return { viewerPresent, webcamActive, webcamError, videoRef };
}

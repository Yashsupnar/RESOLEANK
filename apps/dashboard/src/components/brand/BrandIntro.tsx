import { useEffect, useRef, useState } from "react";
import "./brand-intro.css";

export function BrandIntro() {
    const overlayRef = useRef<HTMLDivElement>(null);
    const lockupRef = useRef<HTMLDivElement>(null);

    const [visible, setVisible] = useState(true);
    const [ready, setReady] = useState(false);
    const [hasTarget, setHasTarget] = useState(false);
    const [exiting, setExiting] = useState(false);

    useEffect(() => {
        let started = false;
        let targetElement: HTMLElement | null = null;

        let mutationObserver: MutationObserver | null = null;
        let resizeObserver: ResizeObserver | null = null;

        let animationFrame = 0;
        const timers: number[] = [];

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        const schedule = (callback: () => void, delay: number) => {
            const timer = window.setTimeout(callback, delay);
            timers.push(timer);
            return timer;
        };

        const finishIntro = () => {
            targetElement?.classList.remove(
                "resoleank-intro-target-hidden"
            );

            setVisible(false);
        };

        const startAnimation = () => {
            if (started) return;

            started = true;
            setReady(true);

            if (reducedMotion) {
                schedule(() => setExiting(true), 100);
                schedule(finishIntro, 450);
                return;
            }

            // Allow the logo to finish docking before fading the overlay.
            schedule(() => setExiting(true), 4000);
            schedule(finishIntro, 4450);
        };

        const measureSidebarLogo = () => {
            const lockup = lockupRef.current;

            if (!lockup) return false;

            // Find the real logo in the existing dashboard sidebar.
            const target = document.querySelector<HTMLElement>(
                ".sidebar .brand-link"
            );

            if (!target) return false;

            const rect = target.getBoundingClientRect();

            if (rect.width <= 0 || rect.height <= 0) {
                return false;
            }

            targetElement = target;

            // Hide the original logo without removing its layout space.
            target.classList.add("resoleank-intro-target-hidden");

            const viewportWidth =
                document.documentElement.clientWidth || window.innerWidth;

            const viewportHeight =
                document.documentElement.clientHeight || window.innerHeight;

            // Calculate the exact centre of the real sidebar logo.
            const targetCenterX = rect.left + rect.width / 2;
            const targetCenterY = rect.top + rect.height / 2;

            const offsetX = targetCenterX - viewportWidth / 2;
            const offsetY = targetCenterY - viewportHeight / 2;

            // Size the intro lockup to the real sidebar logo dimensions.
            lockup.style.setProperty(
                "--dock-width",
                `${rect.width}px`
            );

            lockup.style.setProperty(
                "--dock-height",
                `${rect.height}px`
            );

            lockup.style.setProperty(
                "--dock-x",
                `${offsetX}px`
            );

            lockup.style.setProperty(
                "--dock-y",
                `${offsetY}px`
            );

            // Keep the opening logo large but safely inside the display.
            const startScale = Math.max(
                1,
                Math.min(
                    3.5,
                    (viewportWidth * 0.82) / rect.width,
                    (viewportHeight * 0.48) / rect.height
                )
            );

            lockup.style.setProperty(
                "--start-scale",
                String(startScale)
            );

            setHasTarget(true);

            startAnimation();

            return true;
        };

        const scheduleMeasurement = () => {
            window.cancelAnimationFrame(animationFrame);

            animationFrame = window.requestAnimationFrame(() => {
                measureSidebarLogo();
            });
        };

        // The app and sidebar may finish mounting after this component.
        // Observe the page until the real sidebar logo exists.
        mutationObserver = new MutationObserver(() => {
            if (!targetElement) {
                scheduleMeasurement();
            }
        });

        if (document.body) {
            mutationObserver.observe(document.body, {
                childList: true,
                subtree: true,
            });
        }

        // Observe screen resizing.
        window.addEventListener("resize", scheduleMeasurement);

        // Measure immediately and on the next browser frame.
        scheduleMeasurement();

        // Keep the destination accurate if the sidebar changes size.
        const observeTarget = () => {
            if (!targetElement || typeof ResizeObserver === "undefined") {
                return;
            }

            resizeObserver?.disconnect();

            resizeObserver = new ResizeObserver(() => {
                scheduleMeasurement();
            });

            resizeObserver.observe(targetElement);
        };

        const observerTimer = window.setInterval(() => {
            if (targetElement) {
                observeTarget();
                window.clearInterval(observerTimer);
            }
        }, 100);

        // Fallback: do not leave the dashboard covered if the sidebar
        // is unavailable for some reason.
        schedule(() => {
            if (!started) {
                setHasTarget(false);
                startAnimation();
            }
        }, 1800);

        return () => {
            window.cancelAnimationFrame(animationFrame);

            window.removeEventListener("resize", scheduleMeasurement);

            window.clearInterval(observerTimer);

            mutationObserver?.disconnect();
            resizeObserver?.disconnect();

            timers.forEach((timer) => window.clearTimeout(timer));

            targetElement?.classList.remove(
                "resoleank-intro-target-hidden"
            );
        };
    }, []);

    if (!visible) return null;

    return (
        <div
            ref={overlayRef}
            className={[
                "resoleank-intro-overlay",
                ready ? "is-ready" : "",
                hasTarget ? "has-dock-target" : "",
                exiting ? "is-exiting" : "",
            ].join(" ")}
            role="status"
            aria-label="RESOLEANK introduction"
        >
            <div
                ref={lockupRef}
                className="resoleank-intro-lockup"
            >
                {/* Glow stays attached to the moving logo. */}
                <div
                    className="resoleank-intro-glow"
                    aria-hidden="true"
                />

                {/* Split logo symbol. */}
                <div
                    className="resoleank-intro-symbol"
                    aria-hidden="true"
                >
                    <span className="intro-symbol-half intro-symbol-left">
                        <img
                            src="/brand/resoleank-symbol.png"
                            alt=""
                        />
                    </span>

                    <span className="intro-symbol-half intro-symbol-right">
                        <img
                            src="/brand/resoleank-symbol.png"
                            alt=""
                        />
                    </span>
                </div>

                {/* RESO + LEANK wordmark. */}
                <div className="resoleank-intro-copy">
                    <div className="resoleank-intro-wordmark">
                        <span className="intro-word-reso">
                            RESO
                        </span>

                        <span className="intro-word-leank">
                            LEANK
                        </span>
                    </div>

                    <div className="resoleank-intro-tagline">
                        INTELLIGENT UNDERGROUND
                        <br />
                        PIPELINE MONITORING
                    </div>
                </div>
            </div>
        </div>
    );
}

export default BrandIntro;
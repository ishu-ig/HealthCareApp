import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';

// Full class strings are listed so Tailwind's compiler can detect them.
const VITAL_CARDS = [
    {
        key: 'hr',
        label: 'Heart Rate',
        icon: 'fa-heart-pulse text-red-500 animate-[heartBeatGlow_1.2s_infinite]',
        unit: 'BPM',
        unitClass: 'text-red-500',
        status: 'Normal Sinus',
        card: 'bg-red-500/[0.14] border-red-500/35 shadow-[0_4px_14px_-2px_rgba(239,68,68,0.2)]',
        badge: 'bg-red-500/25 text-red-500 border-red-500/35',
        value: (v) => v.heartRate,
    },
    {
        key: 'bp',
        label: 'Blood Pressure',
        icon: 'fa-droplet text-sky-400',
        unit: 'mmHg',
        unitClass: 'text-sky-400',
        status: 'Optimal BP',
        card: 'bg-[#06a3da]/[0.14] border-[#06a3da]/35 shadow-[0_4px_14px_-2px_rgba(6,163,218,0.2)]',
        badge: 'bg-sky-400/25 text-sky-400 border-sky-400/35',
        value: (v) => `${v.sysBP}/${v.diaBP}`,
    },
    {
        key: 'spo2',
        label: 'Oxygen (SpO₂)',
        icon: 'fa-lungs text-emerald-500',
        unit: '%',
        unitClass: 'text-emerald-500',
        status: 'Optimal O₂',
        card: 'bg-emerald-500/[0.14] border-emerald-500/35 shadow-[0_4px_14px_-2px_rgba(16,185,129,0.2)]',
        badge: 'bg-emerald-500/25 text-emerald-500 border-emerald-500/35',
        value: (v) => v.spo2,
    },
    {
        key: 'temp',
        label: 'Body Temp',
        icon: 'fa-temperature-half text-amber-500',
        unit: '°F',
        unitClass: 'text-amber-500',
        status: 'Afebrile Norm',
        card: 'bg-amber-500/[0.14] border-amber-500/35 shadow-[0_4px_14px_-2px_rgba(245,158,11,0.2)]',
        badge: 'bg-amber-500/25 text-amber-500 border-amber-500/35',
        value: (v) => v.tempF,
    },
];

export default function PatientTelemetryModal({ isOpen, onClose }) {
    const [isStreaming] = useState(true);
    const [countdown, setCountdown] = useState(30);
    const [isUpdating, setIsUpdating] = useState(false);

    const [vitals, setVitals] = useState({
        heartRate: 74,
        sysBP: 118,
        diaBP: 78,
        spo2: 99,
        tempF: 98.6,
    });

    const intervalRef = useRef(null);

    // Escape key + body scroll lock
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && isOpen) onClose();
        };
        if (isOpen) {
            window.addEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, onClose]);

    // Minor natural fluctuations on sync
    const triggerLiveSync = () => {
        setIsUpdating(true);
        setTimeout(() => setIsUpdating(false), 800);

        setVitals((prev) => {
            const hrDelta = Math.floor(Math.random() * 5) - 2;
            return {
                heartRate: Math.min(84, Math.max(68, prev.heartRate + hrDelta)),
                sysBP: Math.min(124, Math.max(116, 118 + (Math.floor(Math.random() * 5) - 2))),
                diaBP: Math.min(82, Math.max(76, 78 + (Math.floor(Math.random() * 3) - 1))),
                spo2: Math.min(100, Math.max(98, 99 + (Math.random() > 0.7 ? 1 : 0))),
                tempF: +(98.6 + (Math.random() * 0.4 - 0.2)).toFixed(1),
            };
        });
    };

    // 30-second countdown & auto-sync loop
    useEffect(() => {
        if (!isOpen || !isStreaming) return;

        intervalRef.current = setInterval(() => {
            setCountdown((prev) => {
                if (prev <= 1) {
                    triggerLiveSync();
                    return 30;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(intervalRef.current);
    }, [isOpen, isStreaming]);

    const handleManualSync = () => {
        triggerLiveSync();
        setCountdown(30);
    };

    if (!isOpen) return null;

    return (
        <div
            onClick={onClose}
            className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-[rgba(5,12,26,0.82)] backdrop-blur-[10px] animate-[telemetryFadeIn_0.22s_ease-out]"
        >
            {/* Keyframes only — everything else is Tailwind.
          (Move these into tailwind.config.js `theme.extend.keyframes` if preferred.) */}
            <style>{`
        @keyframes telemetryFadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes telemetryScaleUp {
          from { opacity: 0; transform: scale(0.96) translateY(8px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes livePulseDot {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.4); opacity: 0.6; }
        }
        @keyframes ecgSweepAnim { 0% { stroke-dashoffset: 700; } 100% { stroke-dashoffset: 0; } }
        @keyframes heartBeatGlow {
          0%, 100% { transform: scale(1); }
          30% { transform: scale(1.18); filter: drop-shadow(0 0 6px rgba(239, 68, 68, 0.7)); }
          60% { transform: scale(1.05); }
        }
        @keyframes flashUpdated {
          0% { background-color: rgba(6, 163, 218, 0.22); }
          100% { background-color: transparent; }
        }
      `}</style>

            {/* Modal window */}
            <div
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-[660px] max-h-[90vh] overflow-y-auto rounded-3xl text-white border-[1.5px] border-[#06a3da]/45 bg-[linear-gradient(155deg,#07152b_0%,#0a1e3f_55%,#06172d_100%)] shadow-[0_25px_60px_-10px_rgba(0,0,0,0.85),0_0_35px_rgba(6,163,218,0.2)] animate-[telemetryScaleUp_0.22s_ease-out] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-[#06a3da]/40 [&::-webkit-scrollbar-thumb]:rounded"
            >
                {/* Ambient glow */}
                <div className="pointer-events-none absolute -top-10 -right-10 h-[220px] w-[220px] rounded-full bg-[radial-gradient(circle,rgba(6,163,218,0.25)_0%,transparent_70%)]" />

                {/* ═══ 1. HEADER ═══ */}
                <div className="relative z-10 flex items-center justify-between border-b border-white/15 bg-[#07152b]/70 p-3 md:px-6">
                    <div className="flex items-center gap-2.5">
                        <div className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-[10px] border border-[#06a3da]/55 bg-gradient-to-br from-[#06a3da]/30 to-sky-600/50 text-[1.05rem] text-sky-400">
                            <i className="fa fa-wave-pulse" />
                        </div>

                        <div>
                            <div className="mb-0.5 flex items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/50 bg-emerald-500/20 px-2 py-0.5 text-[0.68rem] font-extrabold tracking-wide text-emerald-400">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_6px_#10b981] animate-[livePulseDot_1.5s_infinite]" />
                                    LIVE
                                </span>
                                <span className="text-xs text-white/50">BLE 5.3 Sensor Stream</span>
                            </div>

                            <h4 className="m-0 font-['Outfit',sans-serif] text-[1.15rem] font-bold tracking-tight text-white">
                                Patient Bio-Telemetry IoT
                            </h4>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={handleManualSync}
                            title="Sync now"
                            className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-2.5 py-1 text-xs text-slate-200 transition hover:bg-white/10"
                        >
                            <i className={`fa fa-rotate ${isUpdating ? 'fa-spin text-cyan-400' : 'text-[#06a3da]'}`} />
                            <span className="hidden sm:inline">{countdown}s</span>
                        </button>

                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close"
                            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/30 bg-white/[0.08] p-0 text-[0.9rem] text-white transition hover:bg-white/20"
                        >
                            <i className="fa fa-times" />
                        </button>
                    </div>
                </div>

                {/* ═══ 2. BODY ═══ */}
                <div className="relative z-[5] p-3 md:px-6">
                    {/* Device strip */}
                    <div className="mb-3 flex items-center justify-between rounded-xl border border-[#06a3da]/25 bg-[#06a3da]/10 px-3 py-2 text-[0.78rem]">
                        <div className="flex items-center gap-2 text-white">
                            <i className="fa fa-bluetooth-b text-cyan-400" />
                            <span>Sensor:</span>
                            <strong className="text-cyan-400">HealthBand Pro v4 (BLE 5.3)</strong>
                        </div>
                        <div className="flex items-center gap-2.5 text-white/50">
                            <span><i className="fa fa-battery-three-quarters mr-1 text-emerald-500" />96%</span>
                            <span><i className="fa fa-wifi mr-1 text-cyan-400" />-42 dBm</span>
                        </div>
                    </div>

                    {/* Vitals grid */}
                    <div className="mb-3 grid grid-cols-2 gap-2.5">
                        {VITAL_CARDS.map((c) => (
                            <div
                                key={c.key}
                                className={`h-full rounded-3xl border-[1.2px] p-3 transition duration-200 hover:-translate-y-0.5 ${c.card} ${isUpdating ? 'animate-[flashUpdated_0.8s_ease-out]' : ''
                                    }`}
                            >
                                <div className="mb-1 flex items-center justify-between">
                                    <span className="text-[0.7rem] font-bold uppercase text-white/50">{c.label}</span>
                                    <i className={`fa ${c.icon}`} />
                                </div>
                                <div className="my-1 flex items-baseline gap-1">
                                    <span className="font-['Outfit',sans-serif] text-[1.75rem] font-bold leading-none text-white">
                                        {c.value(vitals)}
                                    </span>
                                    <span className={`text-[0.78rem] font-bold ${c.unitClass}`}>{c.unit}</span>
                                </div>
                                <span className={`inline-block rounded-full border px-2 py-0.5 text-[0.65rem] font-semibold ${c.badge}`}>
                                    {c.status}
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* ECG strip */}
                    <div className="mb-3 rounded-xl border-[1.2px] border-[#06a3da]/30 bg-[#040d1a] px-3 py-2.5">
                        <div className="mb-1 flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                                <i className="fa fa-wave-pulse text-[0.75rem] text-red-500" />
                                <span className="text-[0.76rem] font-bold text-white">Continuous Lead-II ECG</span>
                            </div>
                            <span className="rounded-full bg-red-500/25 px-2 py-0.5 text-[0.65rem] text-red-500">
                                74 BPM • R-R 810ms
                            </span>
                        </div>

                        <div className="h-9 overflow-hidden">
                            <svg
                                viewBox="0 0 600 40"
                                preserveAspectRatio="none"
                                className="h-full w-full drop-shadow-[0_0_6px_rgba(6,163,218,0.7)]"
                            >
                                <path
                                    d="M0,20 L60,20 L70,20 L80,10 L90,32 L100,5 L110,28 L120,20 L150,20 L200,20 L210,20 L220,10 L230,32 L240,5 L250,28 L260,20 L290,20 L340,20 L350,20 L360,10 L370,32 L380,5 L390,28 L400,20 L430,20 L480,20 L490,20 L500,10 L510,32 L520,5 L530,28 L540,20 L600,20"
                                    fill="none"
                                    stroke="#38bdf8"
                                    strokeWidth="2.2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeDasharray="600"
                                    className="animate-[ecgSweepAnim_3s_linear_infinite]"
                                />
                            </svg>
                        </div>
                    </div>

                    {/* My Health callout */}
                    <div className="relative overflow-hidden rounded-3xl border-[1.5px] border-[#06a3da]/45 bg-gradient-to-br from-[#06a3da]/[0.18] to-sky-600/[0.28] p-3 shadow-[0_6px_20px_-4px_rgba(6,163,218,0.25)]">
                        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <div className="mb-1 flex items-center gap-1.5 text-[0.88rem] font-bold text-white">
                                    <i className="fa fa-chart-line text-cyan-400" />
                                    <span>Looking for full historical logs &amp; detailed trends?</span>
                                </div>
                                <p className="m-0 text-[0.78rem] leading-snug text-white/50">
                                    Access 24-hr telemetry logs, multi-sensor calibration, glucose CGM, and printable PDF
                                    reports in <strong className="text-white/80">My Health</strong>.
                                </p>
                            </div>

                            <Link
                                href="/my-health"
                                onClick={onClose}
                                className="inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-br from-[#06a3da] to-sky-600 px-4 py-2 font-['Outfit',sans-serif] text-[0.82rem] font-bold text-white no-underline shadow-[0_4px_14px_rgba(6,163,218,0.4)] transition hover:brightness-110"
                            >
                                <span>Go to My Health</span>
                                <i className="fa fa-arrow-right text-xs" />
                            </Link>
                        </div>
                    </div>
                </div>

                {/* ═══ 3. FOOTER ═══ */}
                <div className="flex items-center justify-between border-t border-white/15 bg-[#07152b]/85 p-2.5 md:px-6">
                    <span className="text-xs text-white/50">
                        <i className="fa fa-shield-halved mr-1 text-emerald-500" />
                        256-bit Encrypted Telemetry Stream
                    </span>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-full border border-white/30 px-3 py-1 text-[0.8rem] font-semibold text-slate-200 transition hover:bg-white/10"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}
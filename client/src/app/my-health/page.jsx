'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Activity,
  HeartPulse,
  Thermometer,
  Wind,
  Droplets,
  Bluetooth,
  AlertTriangle,
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  Video,
  FileText,
  Clock,
  Plus,
} from 'lucide-react';
import Link from 'next/link';

export default function MyHealthPage() {
  const canvasRef = useRef(null);

  // Live fluctuating vitals
  const [bpm, setBpm] = useState(74);
  const [spO2, setSpO2] = useState(99);
  const [systolic, setSystolic] = useState(118);
  const [diastolic, setDiastolic] = useState(78);
  const [temp, setTemp] = useState(98.4);
  const [glucose, setGlucose] = useState(96);
  const [syncedTime, setSyncedTime] = useState(new Date().toLocaleTimeString());
  const [sosSent, setSosSent] = useState(false);

  // Simulated live fluctuating telemetry
  useEffect(() => {
    const interval = setInterval(() => {
      setBpm((prev) => Math.min(105, Math.max(62, prev + (Math.floor(Math.random() * 5) - 2))));
      setSpO2((prev) => Math.min(100, Math.max(96, prev + (Math.random() > 0.6 ? (Math.random() > 0.5 ? 1 : -1) : 0))));
      setSyncedTime(new Date().toLocaleTimeString());
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  // Animated ECG Waveform on Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let x = 0;
    const height = canvas.height;
    const width = canvas.width;
    const mid = height / 2;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, width, height);

    const drawGrid = () => {
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 0.5;
      for (let i = 0; i < width; i += 20) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, height);
        ctx.stroke();
      }
      for (let j = 0; j < height; j += 20) {
        ctx.beginPath();
        ctx.moveTo(0, j);
        ctx.lineTo(width, j);
        ctx.stroke();
      }
    };

    drawGrid();

    let step = 0;
    const render = () => {
      step++;
      const speed = 2.5;

      // Calculate ECG cycle point
      const cycle = step % 80;
      let y = mid;
      if (cycle === 30) y = mid - 8; // P wave
      else if (cycle === 38) y = mid + 6; // Q wave
      else if (cycle === 42) y = mid - 45; // R wave (high spike)
      else if (cycle === 46) y = mid + 20; // S wave
      else if (cycle === 55) y = mid - 14; // T wave

      // Erase trailing sweep line
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x + 2, 0, 16, height);

      // Draw point
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 2;
      ctx.shadowBlur = 4;
      ctx.shadowColor = '#22c55e';
      ctx.beginPath();
      ctx.moveTo(x, mid);
      ctx.lineTo(x + speed, y);
      ctx.stroke();

      x += speed;
      if (x >= width) {
        x = 0;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const handleSos = () => {
    setSosSent(true);
    setTimeout(() => setSosSent(false), 5000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                Continuous Tele-Monitoring Stream
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
              Patient Bio-Telemetry & IoT Vitals
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Real-time physiological parameters synced from Bluetooth medical sensors.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-mono text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl">
              Last Synced: {syncedTime}
            </span>
            <button
              onClick={handleSos}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold shadow-lg transition ${
                sosSent
                  ? 'bg-emerald-600 text-white'
                  : 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
              {sosSent ? 'Emergency Team Alerted!' : 'Emergency SOS'}
            </button>
            <Link
              href="/video-consultation"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition shadow-lg shadow-purple-600/20"
            >
              <Video className="w-4 h-4" />
              Doctor Live Room
            </Link>
          </div>
        </div>

        {/* Live ECG Canvas Display */}
        <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
              <Activity className="w-4 h-4 text-emerald-400" />
              <span>Lead II Continuous Electrocardiogram (ECG)</span>
            </div>
            <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
              Normal Sinus Rhythm
            </span>
          </div>

          <div className="relative w-full rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
            <canvas ref={canvasRef} width={1100} height={180} className="w-full h-[160px] sm:h-[180px]" />
          </div>
        </div>

        {/* Real-Time Metrics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Heart Rate */}
          <div className="bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-800 shadow-md">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold">Heart Rate</span>
              <HeartPulse className="w-4 h-4 text-rose-400 animate-pulse" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white">{bpm}</div>
            <span className="text-[11px] text-slate-400">BPM (Resting)</span>
            <div className="mt-3 text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> In Normal Range (60-100)
            </div>
          </div>

          {/* Blood Oxygen SpO2 */}
          <div className="bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-800 shadow-md">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold">Oxygen (SpO2)</span>
              <Wind className="w-4 h-4 text-sky-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white">{spO2}%</div>
            <span className="text-[11px] text-slate-400">Arterial Saturation</span>
            <div className="mt-3 text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Optimum (&ge; 95%)
            </div>
          </div>

          {/* Blood Pressure */}
          <div className="bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-800 shadow-md">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold">Blood Pressure</span>
              <Activity className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white">
              {systolic}/{diastolic}
            </div>
            <span className="text-[11px] text-slate-400">mmHg (Systolic/Diastolic)</span>
            <div className="mt-3 text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Normotensive
            </div>
          </div>

          {/* Body Temperature */}
          <div className="bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-800 shadow-md">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold">Core Temp</span>
              <Thermometer className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white">{temp}&deg;F</div>
            <span className="text-[11px] text-slate-400">Axillary Reading</span>
            <div className="mt-3 text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Afebrile
            </div>
          </div>

          {/* Blood Glucose */}
          <div className="bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-800 shadow-md col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold">Blood Glucose</span>
              <Droplets className="w-4 h-4 text-teal-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white">{glucose}</div>
            <span className="text-[11px] text-slate-400">mg/dL (Fasting)</span>
            <div className="mt-3 text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Target Met
            </div>
          </div>
        </div>

        {/* Connected Medical Devices & Health Log */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Paired IoT Devices (col-span-5) */}
          <div className="lg:col-span-5 bg-slate-900 rounded-2xl p-5 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Bluetooth className="w-4 h-4 text-sky-400" />
                Paired Bluetooth Diagnostic Devices
              </h3>
              <span className="text-[11px] text-emerald-400 font-semibold">4 Active</span>
            </div>

            <div className="space-y-3">
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white">Smart PPG Pulse Oximeter</h4>
                  <p className="text-[10px] text-slate-400">BLE Model OX-400 • Battery 88%</p>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Streaming
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white">Digital Arm BP Monitor</h4>
                  <p className="text-[10px] text-slate-400">Omron Connect Sync • Battery 94%</p>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Standby
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white">Continuous Glucose Monitor (CGM)</h4>
                  <p className="text-[10px] text-slate-400">Freestyle Sensor #892 • Calibrated</p>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Streaming
                </span>
              </div>
            </div>
          </div>

          {/* Recent Telemetry Logs (col-span-7) */}
          <div className="lg:col-span-7 bg-slate-900 rounded-2xl p-5 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-purple-400" />
                Recent Synced Telemetry Records
              </h3>
              <Link
                href="/profile"
                className="text-xs text-sky-400 hover:text-sky-300 font-semibold"
              >
                Export PDF
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="pb-2 font-medium">Timestamp</th>
                    <th className="pb-2 font-medium">Pulse (BPM)</th>
                    <th className="pb-2 font-medium">BP (mmHg)</th>
                    <th className="pb-2 font-medium">SpO2</th>
                    <th className="pb-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                  <tr>
                    <td className="py-2.5">Today 09:30 AM</td>
                    <td className="py-2.5 text-white font-bold">72</td>
                    <td className="py-2.5">120/80</td>
                    <td className="py-2.5 text-sky-400">99%</td>
                    <td className="py-2.5 text-emerald-400">Optimal</td>
                  </tr>
                  <tr>
                    <td className="py-2.5">Yesterday 08:00 PM</td>
                    <td className="py-2.5 text-white font-bold">76</td>
                    <td className="py-2.5">118/79</td>
                    <td className="py-2.5 text-sky-400">98%</td>
                    <td className="py-2.5 text-emerald-400">Optimal</td>
                  </tr>
                  <tr>
                    <td className="py-2.5">Yesterday 02:15 PM</td>
                    <td className="py-2.5 text-white font-bold">81</td>
                    <td className="py-2.5">122/82</td>
                    <td className="py-2.5 text-sky-400">98%</td>
                    <td className="py-2.5 text-emerald-400">Optimal</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


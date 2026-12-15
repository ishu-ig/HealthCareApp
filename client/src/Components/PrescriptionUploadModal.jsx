"use client";

import React, { useEffect, useRef, useState } from "react";
import {
    Upload,
    ScanLine,
    Camera,
    FileText,
    X,
    CheckCircle2,
    AlertCircle,
    RotateCcw,
    Pill,
    FlaskConical,
} from "lucide-react";

export default function PrescriptionUploadModal({
    isOpen,
    initialMode = "upload",
    onClose,
}) {
    const [mode, setMode] = useState(initialMode);
    const [purpose, setPurpose] = useState("medicine");
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");
    const [notes, setNotes] = useState("");
    const [submitted, setSubmitted] = useState(false);

    // Camera scan state
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const streamRef = useRef(null);
    const [cameraActive, setCameraActive] = useState(false);
    const [cameraError, setCameraError] = useState("");
    const [capturedDataUrl, setCapturedDataUrl] = useState("");

    useEffect(() => {
        if (isOpen) {
            setMode(initialMode);
            setSubmitted(false);
        }
    }, [isOpen, initialMode]);

    const stopCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
        }
        setCameraActive(false);
    };

    useEffect(() => {
        if (!isOpen || mode !== "scan" || capturedDataUrl) {
            stopCamera();
            return;
        }

        let cancelled = false;
        async function startCamera() {
            setCameraError("");
            if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
                setCameraError("Camera access is not supported in this browser. Please use File Upload instead.");
                return;
            }
            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: "environment" },
                });
                if (cancelled) {
                    stream.getTracks().forEach((t) => t.stop());
                    return;
                }
                streamRef.current = stream;
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
                setCameraActive(true);
            } catch {
                setCameraError("Camera permission denied or no camera found. You can switch to File Upload.");
            }
        }

        startCamera();
        return () => {
            cancelled = true;
            stopCamera();
        };
    }, [isOpen, mode, capturedDataUrl]);

    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

    if (!isOpen) return null;

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setSelectedFile(file);
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        if (file.type.startsWith("image/")) {
            setPreviewUrl(URL.createObjectURL(file));
        } else {
            setPreviewUrl("");
        }
    };

    const handleCapture = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !canvas) return;
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
        setCapturedDataUrl(dataUrl);
        stopCamera();
    };

    const handleRetake = () => {
        setCapturedDataUrl("");
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (mode === "upload" && !selectedFile) return;
        if (mode === "scan" && !capturedDataUrl) return;
        setSubmitted(true);
    };

    const handleClose = () => {
        stopCamera();
        setSelectedFile(null);
        setPreviewUrl("");
        setCapturedDataUrl("");
        setNotes("");
        setSubmitted(false);
        setCameraError("");
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
            <div className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between bg-gradient-to-r from-[#091e3e] to-[#0c2b5c] px-6 py-4 text-white">
                    <div className="flex items-center gap-2.5">
                        {mode === "scan" ? (
                            <ScanLine className="h-5 w-5 text-teal-300" />
                        ) : (
                            <Upload className="h-5 w-5 text-teal-300" />
                        )}
                        <div>
                            <h3 className="text-base font-bold">
                                {mode === "scan" ? "Scan Prescription / Report" : "Upload Prescription / Report"}
                            </h3>
                            <p className="text-[11px] text-slate-300">
                                For Pharmacy medicines or Diagnostic Lab tests
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={handleClose}
                        aria-label="Close modal"
                        className="rounded-full p-1.5 text-white/80 transition hover:bg-white/10 hover:text-white"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Mode Tabs */}
                {!submitted && (
                    <div className="flex border-b border-slate-200 bg-slate-50 p-1.5">
                        <button
                            type="button"
                            onClick={() => setMode("upload")}
                            className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2 text-xs font-bold transition ${
                                mode === "upload"
                                    ? "bg-white text-[#0c2340] shadow-xs"
                                    : "text-slate-500 hover:text-slate-800"
                            }`}
                        >
                            <Upload className="h-3.5 w-3.5" />
                            <span>File Upload</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setMode("scan")}
                            className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2 text-xs font-bold transition ${
                                mode === "scan"
                                    ? "bg-white text-[#0c2340] shadow-xs"
                                    : "text-slate-500 hover:text-slate-800"
                            }`}
                        >
                            <ScanLine className="h-3.5 w-3.5" />
                            <span>Camera Scan</span>
                        </button>
                    </div>
                )}

                <div className="p-6">
                    {submitted ? (
                        <div className="py-6 text-center">
                            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                                <CheckCircle2 className="h-8 w-8" />
                            </div>
                            <h4 className="text-lg font-extrabold text-[#0c2340]">
                                {mode === "scan" ? "Scan Captured Successfully" : "File Uploaded Successfully"}
                            </h4>
                            <p className="mt-1.5 text-sm text-slate-600">
                                Our licensed {purpose === "medicine" ? "pharmacist" : "diagnostic team"} will review your{" "}
                                {purpose === "medicine" ? "prescription" : "lab request"} shortly.
                            </p>
                            <button
                                type="button"
                                onClick={handleClose}
                                className="mt-6 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
                            >
                                Done
                            </button>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Purpose selector */}
                            <div>
                                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                                    Select Service
                                </label>
                                <div className="grid grid-cols-2 gap-2.5">
                                    <button
                                        type="button"
                                        onClick={() => setPurpose("medicine")}
                                        className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition ${
                                            purpose === "medicine"
                                                ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                                                : "border-slate-200 text-slate-600 hover:bg-slate-50"
                                        }`}
                                    >
                                        <Pill className="h-4 w-4" />
                                        Pharmacy Medicines
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setPurpose("labtest")}
                                        className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition ${
                                            purpose === "labtest"
                                                ? "border-[#06A3DA] bg-sky-50 text-[#0484B8]"
                                                : "border-slate-200 text-slate-600 hover:bg-slate-50"
                                        }`}
                                    >
                                        <FlaskConical className="h-4 w-4" />
                                        Lab Tests
                                    </button>
                                </div>
                            </div>

                            {mode === "upload" ? (
                                <div>
                                    <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-7 text-center transition hover:border-emerald-500 hover:bg-emerald-50/40">
                                        <input
                                            type="file"
                                            accept="image/*,.pdf"
                                            onChange={handleFileChange}
                                            className="hidden"
                                        />
                                        {previewUrl ? (
                                            /* eslint-disable-next-line @next/next/no-img-element */
                                            <img
                                                src={previewUrl}
                                                alt="Prescription preview"
                                                className="mb-3 max-h-40 rounded-xl object-contain shadow-xs"
                                            />
                                        ) : selectedFile ? (
                                            <div className="mb-2 flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-bold text-[#0c2340] shadow-xs">
                                                <FileText className="h-4 w-4 text-emerald-600" />
                                                <span>{selectedFile.name}</span>
                                            </div>
                                        ) : (
                                            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                                                <Upload className="h-5 w-5" />
                                            </div>
                                        )}
                                        <span className="text-sm font-bold text-[#0c2340]">
                                            {selectedFile ? "Click to change file" : "Choose Prescription or PDF"}
                                        </span>
                                        <span className="mt-0.5 text-xs text-slate-500">
                                            Supports JPG, PNG, or PDF up to 10MB
                                        </span>
                                    </label>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    <canvas ref={canvasRef} className="hidden" />
                                    {cameraError ? (
                                        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
                                            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                                            <span>{cameraError}</span>
                                        </div>
                                    ) : capturedDataUrl ? (
                                        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900">
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                                src={capturedDataUrl}
                                                alt="Scanned prescription"
                                                className="max-h-60 w-full object-contain"
                                            />
                                            <button
                                                type="button"
                                                onClick={handleRetake}
                                                className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-slate-800 shadow-md hover:bg-white"
                                            >
                                                <RotateCcw className="h-3.5 w-3.5" />
                                                Retake
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="relative overflow-hidden rounded-2xl bg-slate-900">
                                            <video
                                                ref={videoRef}
                                                autoPlay
                                                playsInline
                                                muted
                                                className="h-56 w-full object-cover"
                                            />
                                            {cameraActive && (
                                                <div className="pointer-events-none absolute inset-4 rounded-xl border-2 border-dashed border-teal-400/70" />
                                            )}
                                            <div className="flex justify-center bg-slate-950/90 py-3">
                                                <button
                                                    type="button"
                                                    onClick={handleCapture}
                                                    disabled={!cameraActive}
                                                    className="inline-flex items-center gap-2 rounded-full bg-teal-500 px-5 py-2 text-xs font-bold text-[#0c2340] shadow-md transition hover:bg-teal-400 disabled:opacity-50"
                                                >
                                                    <Camera className="h-4 w-4" />
                                                    Capture Scan
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            <div>
                                <label className="mb-1 block text-xs font-bold text-slate-600">
                                    Notes (Optional)
                                </label>
                                <input
                                    type="text"
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    placeholder="E.g., Need 15 days dosage, or morning home collection"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-emerald-500 focus:bg-white"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={(mode === "upload" && !selectedFile) || (mode === "scan" && !capturedDataUrl)}
                                className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {mode === "scan" ? "Submit Scanned Document" : "Upload & Submit"}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}

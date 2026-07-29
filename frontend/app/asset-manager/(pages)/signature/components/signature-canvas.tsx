"use client";

import React, { useRef, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PenTool, Trash2, CheckCircle2, Maximize2 } from "lucide-react";

interface SignatureCanvasProps {
  onSignatureChange: (signature: string | null) => void;
}

function SignaturePad({
  canvasRef,
  onSignature,
  height = 240,
}: {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  onSignature: (dataUrl: string) => void;
  height?: number;
}) {
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const pointsRef = useRef<{ x: number; y: number }[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 2 : 2;

      canvas.width = rect.width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.scale(dpr, dpr);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.strokeStyle = "#0f172a"; // Rich charcoal navy ink
        ctx.lineWidth = 2.5;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        contextRef.current = ctx;
      }
    }
  }, [height]);

  const getOffset = (e: any) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();

    if (e.touches && e.touches[0]) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    }
    return {
      x: e.nativeEvent.offsetX,
      y: e.nativeEvent.offsetY,
    };
  };

  const startDrawing = (e: any) => {
    const pt = getOffset(e);
    pointsRef.current = [pt];
    const ctx = contextRef.current;
    if (ctx) {
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
    }
    setIsDrawing(true);
  };

  const draw = (e: any) => {
    if (!isDrawing) return;
    const pt = getOffset(e);
    const pts = pointsRef.current;
    pts.push(pt);

    const ctx = contextRef.current;
    if (ctx && pts.length >= 2) {
      const p1 = pts[pts.length - 2];
      const p2 = pts[pts.length - 1];
      const xc = (p1.x + p2.x) / 2;
      const yc = (p1.y + p2.y) / 2;

      ctx.quadraticCurveTo(p1.x, p1.y, xc, yc);
      ctx.stroke();
    }
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    pointsRef.current = [];
    if (canvasRef.current) {
      const signature = canvasRef.current.toDataURL("image/png");
      onSignature(signature);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm group">
      {/* Clean, centered signature guide line */}
      <div className="absolute left-6 right-6 bottom-10 border-b border-slate-200 pointer-events-none flex justify-between items-center text-[10px] text-slate-400 font-sans select-none pb-1">
        <span className="flex items-center gap-1 font-semibold text-slate-400">
          <span className="text-orange-500 font-bold text-sm">✕</span> Sign above this line
        </span>
        <span className="uppercase text-[9px] tracking-wider text-slate-300">Digital Signature</span>
      </div>

      <canvas
        ref={canvasRef}
        className="w-full cursor-crosshair touch-none relative z-10 bg-white"
        style={{ height }}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
      />
    </div>
  );
}

export function SignatureCanvas({ onSignatureChange }: SignatureCanvasProps) {
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const modalCanvasRef = useRef<HTMLCanvasElement>(null) as React.RefObject<HTMLCanvasElement>;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [signature, setSignature] = useState<string | null>(null);

  const handleSignature = (dataUrl: string) => {
    setSignature(dataUrl);
    onSignatureChange(dataUrl);
    if (previewCanvasRef.current && dataUrl) {
      const canvas = previewCanvasRef.current;
      const ctx = canvas.getContext("2d");
      const img = new Image();
      img.onload = () => {
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        }
      };
      img.src = dataUrl;
    }
  };

  const clearSignature = () => {
    setSignature(null);
    onSignatureChange(null);
    const canvas = previewCanvasRef.current;
    const context = canvas?.getContext("2d");
    if (canvas && context) {
      context.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  return (
    <div className="space-y-3">
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogTrigger asChild>
          <div className="group relative border-2 border-dashed border-slate-300 hover:border-orange-500 bg-slate-50 hover:bg-white transition-all rounded-xl p-3 cursor-pointer overflow-hidden shadow-sm">
            {signature ? (
              <div className="relative w-full h-32 flex items-center justify-center bg-white rounded-lg p-2 border border-slate-200">
                <canvas
                  ref={previewCanvasRef}
                  width={400}
                  height={128}
                  className="w-full h-full object-contain bg-white"
                />
                <div className="absolute top-2 right-2 flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                  <CheckCircle2 className="h-3 w-3 text-emerald-600" /> Signature Captured
                </div>
              </div>
            ) : (
              <div className="h-32 flex flex-col items-center justify-center gap-2 text-slate-500 group-hover:text-slate-900 transition-colors">
                <div className="p-3 rounded-full bg-orange-100 text-orange-600 group-hover:scale-110 transition-transform">
                  <PenTool className="h-5 w-5" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-slate-800">Click Here to Sign Document</p>
                  <p className="text-xs text-orange-600 font-medium">Opens digital pen pad</p>
                </div>
              </div>
            )}

            <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white px-2.5 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1 border border-slate-200 text-slate-700 shadow-sm">
              <Maximize2 className="h-3 w-3" /> Open Pad
            </div>
          </div>
        </DialogTrigger>

        <DialogContent className="max-w-xl w-full sm:rounded-2xl p-6 bg-white border-slate-200 text-slate-900 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <PenTool className="h-5 w-5 text-orange-500" /> Draw Official Digital Signature
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            <SignaturePad
              canvasRef={modalCanvasRef}
              onSignature={handleSignature}
              height={260}
            />

            <div className="flex items-center justify-between pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  const canvas = modalCanvasRef.current;
                  if (canvas) {
                    const ctx = canvas.getContext("2d");
                    if (ctx) {
                      ctx.clearRect(0, 0, canvas.width, canvas.height);
                      handleSignature("");
                    }
                  }
                }}
                className="text-slate-700 hover:text-red-600 border-slate-200 bg-white hover:bg-slate-50 font-medium"
              >
                <Trash2 className="mr-1.5 h-4 w-4 text-slate-400" /> Clear Canvas
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsModalOpen(false)}
                  className="text-slate-700 border-slate-200 bg-white hover:bg-slate-50"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setIsModalOpen(false)}
                  disabled={!signature}
                  className="bg-orange-500 hover:bg-orange-600 text-white font-semibold shadow-md px-5"
                >
                  Save Signature
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {signature && (
        <div className="flex justify-end">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={clearSignature}
            className="text-xs text-slate-500 hover:text-red-600 h-7 px-2"
          >
            <Trash2 className="mr-1 h-3 w-3" /> Clear Signature
          </Button>
        </div>
      )}
    </div>
  );
}
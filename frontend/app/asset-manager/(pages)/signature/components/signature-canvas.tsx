"use client";

import { useRef, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface SignatureCanvasProps {
  onSignatureChange: (signature: string | null) => void;
}

function SignaturePad({
  canvasRef,
  onSignature,
  height = 200,
}: {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  onSignature: (dataUrl: string) => void;
  height?: number;
}) {
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.width = canvas.offsetWidth * 2;
      canvas.height = height * 2;
      canvas.style.width = `${canvas.offsetWidth}px`;
      canvas.style.height = `${height}px`;

      const context = canvas.getContext("2d");
      if (context) {
        context.scale(2, 2);
        context.lineCap = "round";
        context.strokeStyle = "black";
        context.lineWidth = 2;
        contextRef.current = context;
      }
    }
  }, [height]);

  const getOffset = (e: any) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();

    if (e.touches) {
      return {
        offsetX: e.touches[0].clientX - rect.left,
        offsetY: e.touches[0].clientY - rect.top,
      };
    }
    return {
      offsetX: e.nativeEvent.offsetX,
      offsetY: e.nativeEvent.offsetY,
    };
  };

  const startDrawing = (e: any) => {
    const { offsetX, offsetY } = getOffset(e);
    contextRef.current?.beginPath();
    contextRef.current?.moveTo(offsetX, offsetY);
    setIsDrawing(true);
  };

  const draw = (e: any) => {
    if (!isDrawing) return;
    const { offsetX, offsetY } = getOffset(e);
    contextRef.current?.lineTo(offsetX, offsetY);
    contextRef.current?.stroke();
  };

  const stopDrawing = () => {
    contextRef.current?.closePath();
    setIsDrawing(false);
    if (canvasRef.current) {
      const signature = canvasRef.current.toDataURL();
      onSignature(signature);
    }
  };

  return (
    <canvas
      ref={canvasRef}
      className="w-full border rounded cursor-crosshair touch-none"
      style={{ height }}
      onMouseDown={startDrawing}
      onMouseMove={draw}
      onMouseUp={stopDrawing}
      onMouseLeave={stopDrawing}
      onTouchStart={startDrawing}
      onTouchMove={draw}
      onTouchEnd={stopDrawing}
    />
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
    if (previewCanvasRef.current) {
      const ctx = previewCanvasRef.current.getContext("2d");
      const img = new Image();
      img.onload = () => {
        ctx?.clearRect(
          0,
          0,
          previewCanvasRef.current!.width,
          previewCanvasRef.current!.height
        );
        ctx?.drawImage(
          img,
          0,
          0,
          previewCanvasRef.current!.width,
          previewCanvasRef.current!.height
        );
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
    <div className="space-y-2">
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogTrigger asChild>
          <div className="border rounded-md p-1 bg-gray-50 cursor-pointer">
            <canvas
              ref={previewCanvasRef}
              className="w-full h-32 border rounded"
              onClick={() => setIsModalOpen(true)}
            />
          </div>
        </DialogTrigger>
        <DialogContent className="max-w-3xl w-full">
          <DialogTitle>Sign Document</DialogTitle>{" "}
          {/* Added DialogTitle for accessibility */}
          <div className="space-y-4">
            <SignaturePad
              canvasRef={modalCanvasRef}
              onSignature={handleSignature}
              height={300}
            />
            <div className="flex justify-between">
              <Button
                variant="outline"
                onClick={() => {
                  const ctx = modalCanvasRef.current?.getContext("2d");
                  if (ctx && modalCanvasRef.current) {
                    ctx.clearRect(
                      0,
                      0,
                      modalCanvasRef.current.width,
                      modalCanvasRef.current.height
                    );
                    handleSignature("");
                  }
                }}
              >
                Clear
              </Button>
              <Button onClick={() => setIsModalOpen(false)}>
                Save Signature
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      <div className="flex justify-end">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={clearSignature}
        >
          Clear Signature
        </Button>
      </div>
    </div>
  );
}



// "use client"

// import { useRef, useState, useEffect } from "react"
// import { Button } from "@/components/ui/button"

// interface SignatureCanvasProps {
//   onSignatureChange: (signature: string | null) => void
// }

// export function SignatureCanvas({ onSignatureChange }: SignatureCanvasProps) {
//   const canvasRef = useRef<HTMLCanvasElement>(null)
//   const contextRef = useRef<CanvasRenderingContext2D | null>(null)
//   const [isDrawing, setIsDrawing] = useState(false)

//   useEffect(() => {
//     // Set up canvas for signature
//     const canvas = canvasRef.current
//     if (canvas) {
//       canvas.width = canvas.offsetWidth * 2
//       canvas.height = canvas.offsetHeight * 2
//       canvas.style.width = `${canvas.offsetWidth}px`
//       canvas.style.height = `${canvas.offsetHeight}px`

//       const context = canvas.getContext("2d")
//       if (context) {
//         context.scale(2, 2)
//         context.lineCap = "round"
//         context.strokeStyle = "black"
//         context.lineWidth = 2
//         contextRef.current = context
//       }
//     }
//   }, [])

//   const startDrawing = ({ nativeEvent }: React.MouseEvent | React.TouchEvent) => {
//     const { offsetX, offsetY } =
//       nativeEvent instanceof MouseEvent
//         ? nativeEvent
//         : {
//             offsetX: nativeEvent.touches[0].clientX - canvasRef.current!.getBoundingClientRect().left,
//             offsetY: nativeEvent.touches[0].clientY - canvasRef.current!.getBoundingClientRect().top,
//           }

//     contextRef.current?.beginPath()
//     contextRef.current?.moveTo(offsetX, offsetY)
//     setIsDrawing(true)
//   }

//   const draw = ({ nativeEvent }: React.MouseEvent | React.TouchEvent) => {
//     if (!isDrawing) return

//     const { offsetX, offsetY } =
//       nativeEvent instanceof MouseEvent
//         ? nativeEvent
//         : {
//             offsetX: nativeEvent.touches[0].clientX - canvasRef.current!.getBoundingClientRect().left,
//             offsetY: nativeEvent.touches[0].clientY - canvasRef.current!.getBoundingClientRect().top,
//           }

//     contextRef.current?.lineTo(offsetX, offsetY)
//     contextRef.current?.stroke()
//   }

//   const stopDrawing = () => {
//     contextRef.current?.closePath()
//     setIsDrawing(false)

//     // Save signature as data URL
//     if (canvasRef.current) {
//       const signature = canvasRef.current.toDataURL()
//       onSignatureChange(signature)
//     }
//   }

//   const clearSignature = () => {
//     const canvas = canvasRef.current
//     const context = contextRef.current
//     if (canvas && context) {
//       context.clearRect(0, 0, canvas.width, canvas.height)
//       onSignatureChange(null)
//     }
//   }

//   return (
//     <div className="space-y-2">
//       <div className="border rounded-md p-1 bg-gray-50">
//         <canvas
//           ref={canvasRef}
//           className="w-full h-32 border rounded cursor-crosshair touch-none"
//           onMouseDown={startDrawing}
//           onMouseMove={draw}
//           onMouseUp={stopDrawing}
//           onMouseLeave={stopDrawing}
//           onTouchStart={startDrawing}
//           onTouchMove={draw}
//           onTouchEnd={stopDrawing}
//         />
//       </div>
//       <div className="flex justify-end">
//         <Button 
//           type="button" 
//           variant="outline" 
//           size="sm" 
//           onClick={clearSignature}
//         >
//           Clear Signature
//         </Button>
//       </div>
//     </div>
//   )
// }
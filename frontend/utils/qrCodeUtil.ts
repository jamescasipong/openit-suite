import QRCode from "qrcode";


export const generateQRCode = async (text: string) => {
    try {
      const canvas = document.createElement("canvas");
      await QRCode.toCanvas(canvas, text, {
        width: 256,
        margin: 2,
        color: {
          dark: "#000000",
          light: "#FFFFFF",
        },
      });
      return canvas.toDataURL();
    } catch (error) {
      console.error("Error generating QR code:", error);
      toast.error("Failed to generate QR code");
      return null;
    }
};
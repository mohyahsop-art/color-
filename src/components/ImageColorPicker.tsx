import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Copy, Check, Upload, Image, Download } from "lucide-react";
import { toast } from "sonner@2.0.3";
import { copyToClipboard as copyText } from "../utils/clipboard";

interface ColorInfo {
  hex: string;
  rgb: string;
  hsl: string;
  name: string;
}

interface ExtractedColor extends ColorInfo {
  x: number;
  y: number;
}

export function ImageColorPicker() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [extractedColors, setExtractedColors] = useState<ExtractedColor[]>([]);
  const [currentColor, setCurrentColor] = useState<ColorInfo | null>(null);
  const [copiedColor, setCopiedColor] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // رفع الصورة
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string);
        setExtractedColors([]);
        setCurrentColor(null);
      };
      reader.readAsDataURL(file);
    }
  };

  // تحويل RGB إلى HEX
  const rgbToHex = (r: number, g: number, b: number): string => {
    return (
      "#" +
      [r, g, b]
        .map((x) => {
          const hex = x.toString(16);
          return hex.length === 1 ? "0" + hex : hex;
        })
        .join("")
    );
  };

  // تحويل RGB إلى HSL
  const rgbToHsl = (r: number, g: number, b: number): string => {
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b),
      min = Math.min(r, g, b);
    let h = 0,
      s = 0,
      l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r:
          h = (g - b) / d + (g < b ? 6 : 0);
          break;
        case g:
          h = (b - r) / d + 2;
          break;
        case b:
          h = (r - g) / d + 4;
          break;
      }
      h /= 6;
    }
    return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(
      l * 100
    )}%)`;
  };

  // اسم اللون بناء على HEX
  const getColorName = (hex: string) => {
    const colors: { [key: string]: string } = {
      "#000000": "Black",
      "#FFFFFF": "White",
      "#FF0000": "Red",
      "#00FF00": "Green",
      "#0000FF": "Blue",
      "#FFFF00": "Yellow",
      "#FF00FF": "Magenta",
      "#00FFFF": "Cyan",
    };
    return colors[hex] || "Custom Color";
  };

  // التعامل مع نقرة المستخدم على الصورة لاختيار اللون
  const handleImageClick = (event: React.MouseEvent<HTMLImageElement>) => {
    if (!selectedImage) return;
    const img = event.currentTarget;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = img.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const scaleX = img.naturalWidth / img.width;
    const scaleY = img.naturalHeight / img.height;
    const imageX = Math.floor(x * scaleX);
    const imageY = Math.floor(y * scaleY);

    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;

    const tempImg = new Image();
    tempImg.onload = () => {
      ctx.drawImage(tempImg, 0, 0);
      const imageData = ctx.getImageData(imageX, imageY, 1, 1);
      const [r, g, b] = imageData.data;

      const hex = rgbToHex(r, g, b);
      const rgb = `rgb(${r}, ${g}, ${b})`;
      const hsl = rgbToHsl(r, g, b);
      const name = getColorName(hex);

      const colorInfo: ColorInfo = { hex, rgb, hsl, name };
      setCurrentColor(colorInfo);

      const newExtractedColor: ExtractedColor = {
        ...colorInfo,
        x: Math.floor(x),
        y: Math.floor(y),
      };
      setExtractedColors((prev) =>
        [...prev.filter((c) => c.hex !== hex), newExtractedColor].slice(-10)
      );
    };
    tempImg.src = selectedImage;
  };

  // نسخ اللون إلى الحافظة
  const copyToClipboard = async (text: string, label: string) => {
    const success = await copyText(text);
    if (success) {
      setCopiedColor(text);
      toast.success(`Copied ${label}: ${text}`);
      setTimeout(() => setCopiedColor(null), 2000);
    } else toast.error("Failed to copy");
  };

  // تنزيل لوحة الألوان
  const downloadPalette = () => {
    if (extractedColors.length === 0) {
      toast.error("No colors extracted yet");
      return;
    }
    const paletteData = {
      colors: extractedColors.map((c) => ({
        name: c.name,
        hex: c.hex,
        rgb: c.rgb,
        hsl: c.hsl,
      })),
      extractedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(paletteData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "color-palette.json";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Palette downloaded successfully");
  };

  return (
    <div className="space-y-6">
      <canvas ref={canvasRef} className="hidden" />

      {/* قسم رفع الصورة */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Image className="h-5 w-5" /> Image Color Picker
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            style={{ display: "none" }}
          />
          <Button
            onClick={() => fileInputRef.current?.click()}
            className="w-full max-w-md"
          >
            <Upload className="h-4 w-4 mr-2" /> Upload Image
          </Button>
          <p className="text-sm text-muted-foreground mt-2">
            Click on any part of the image to extract its color
          </p>
        </CardContent>
      </Card>

      {/* عرض الصورة */}
      {selectedImage && (
        <Card>
          <CardContent className="p-6 flex justify-center">
            <img
              src={selectedImage}
              alt="Selected for color picking"
              className="max-w-full max-h-96 cursor-crosshair rounded-lg shadow-lg"
              onClick={handleImageClick}
            />
          </CardContent>
        </Card>
      )}

      {/* اللون المحدد */}
      {currentColor && (
        <Card>
          <CardHeader>
            <CardTitle>Selected Color</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div
              className="w-full h-32 rounded-lg border-2 border-border transition-colors"
              style={{ backgroundColor: currentColor.hex }}
            />
            <div className="space-y-3">
              {["Name", "HEX", "RGB", "HSL"].map((label, index) => {
                const value =
                  label === "Name"
                    ? currentColor.name
                    : label === "HEX"
                    ? currentColor.hex
                    : label === "RGB"
                    ? currentColor.rgb
                    : currentColor.hsl;
                return (
                  <div
                    key={index}
                    className="flex items-center justify-between"
                  >
                    <span className="text-sm">{label}</span>
                    <div className="flex items-center gap-2">
                      <code className="font-mono">{value}</code>
                      {label !== "Name" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => copyToClipboard(value, label)}
                        >
                          {copiedColor === value ? (
                            <Check className="h-3 w-3" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* لوحة الألوان المستخرجة */}
      {extractedColors.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Extracted Colors</CardTitle>
              <Button size="sm" onClick={downloadPalette}>
                <Download className="h-3 w-3 mr-2" /> Download
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {extractedColors.map((color, index) => (
                <div
                  key={index}
                  className="group relative bg-card border rounded-lg overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div
                    className="h-16 w-full cursor-pointer"
                    style={{ backgroundColor: color.hex }}
                    onClick={() => copyToClipboard(color.hex, color.name)}
                    title={`Click to copy: ${color.hex}`}
                  />
                  <div className="p-2 flex items-center justify-between">
                    <code className="text-xs font-mono">{color.hex}</code>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 w-6 p-0"
                      onClick={() => copyToClipboard(color.hex, color.name)}
                    >
                      {copiedColor === color.hex ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

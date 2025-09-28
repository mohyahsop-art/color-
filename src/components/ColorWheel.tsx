import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Slider } from "./ui/slider";
import { Copy, Check, Palette, RotateCcw, Download } from "lucide-react";
import { toast } from "sonner@2.0.3";
import { copyToClipboard as copyText } from "../utils/clipboard";

interface Color {
  hex: string;
  hsl: { h: number; s: number; l: number };
  name: string;
}

type ColorHarmony = "complementary" | "triadic" | "analogous" | "split-complementary" | "tetradic" | "monochromatic";

export function ColorWheel() {
  const [baseColor, setBaseColor] = useState<Color>({
    hex: "#FF6B6B",
    hsl: { h: 0, s: 70, l: 65 },
    name: "Base Color"
  });
  const [selectedHarmony, setSelectedHarmony] = useState<ColorHarmony>("complementary");
  const [harmonies, setHarmonies] = useState<Color[]>([]);
  const [copiedColor, setCopiedColor] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const harmoniesConfig = {
    complementary: { name: "Complementary", description: "Colors opposite each other on the color wheel" },
    triadic: { name: "Triadic", description: "Three colors evenly spaced around the color wheel" },
    analogous: { name: "Analogous", description: "Colors next to each other on the color wheel" },
    "split-complementary": { name: "Split Complementary", description: "Base color plus two colors adjacent to its complement" },
    tetradic: { name: "Tetradic", description: "Four colors forming a rectangle on the color wheel" },
    monochromatic: { name: "Monochromatic", description: "Different shades and tints of the same color" }
  };

  useEffect(() => {
    drawColorWheel();
    generateHarmony();
  }, [baseColor, selectedHarmony]);

  const hslToHex = (h: number, s: number, l: number): string => {
    h = h % 360;
    s = Math.max(0, Math.min(100, s));
    l = Math.max(0, Math.min(100, l));

    const c = (1 - Math.abs(2 * l / 100 - 1)) * s / 100;
    const x = c * (1 - Math.abs((h / 60) % 2 - 1));
    const m = l / 100 - c / 2;

    let r = 0, g = 0, b = 0;

    if (0 <= h && h < 60) {
      r = c; g = x; b = 0;
    } else if (60 <= h && h < 120) {
      r = x; g = c; b = 0;
    } else if (120 <= h && h < 180) {
      r = 0; g = c; b = x;
    } else if (180 <= h && h < 240) {
      r = 0; g = x; b = c;
    } else if (240 <= h && h < 300) {
      r = x; g = 0; b = c;
    } else if (300 <= h && h < 360) {
      r = c; g = 0; b = x;
    }

    r = Math.round((r + m) * 255);
    g = Math.round((g + m) * 255);
    b = Math.round((b + m) * 255);

    return "#" + [r, g, b].map(x => {
      const hex = x.toString(16);
      return hex.length === 1 ? "0" + hex : hex;
    }).join("");
  };

  const generateHarmony = (): void => {
    const { h, s, l } = baseColor.hsl;
    let colors: Color[] = [];

    switch (selectedHarmony) {
      case "complementary":
        colors = [
          { ...baseColor },
          {
            hex: hslToHex((h + 180) % 360, s, l),
            hsl: { h: (h + 180) % 360, s, l },
            name: "Complementary"
          }
        ];
        break;

      case "triadic":
        colors = [
          { ...baseColor },
          {
            hex: hslToHex((h + 120) % 360, s, l),
            hsl: { h: (h + 120) % 360, s, l },
            name: "Triadic 1"
          },
          {
            hex: hslToHex((h + 240) % 360, s, l),
            hsl: { h: (h + 240) % 360, s, l },
            name: "Triadic 2"
          }
        ];
        break;

      case "analogous":
        colors = [
          {
            hex: hslToHex((h - 30 + 360) % 360, s, l),
            hsl: { h: (h - 30 + 360) % 360, s, l },
            name: "Analogous 1"
          },
          { ...baseColor },
          {
            hex: hslToHex((h + 30) % 360, s, l),
            hsl: { h: (h + 30) % 360, s, l },
            name: "Analogous 2"
          }
        ];
        break;

      case "split-complementary":
        colors = [
          { ...baseColor },
          {
            hex: hslToHex((h + 150) % 360, s, l),
            hsl: { h: (h + 150) % 360, s, l },
            name: "Split Comp 1"
          },
          {
            hex: hslToHex((h + 210) % 360, s, l),
            hsl: { h: (h + 210) % 360, s, l },
            name: "Split Comp 2"
          }
        ];
        break;

      case "tetradic":
        colors = [
          { ...baseColor },
          {
            hex: hslToHex((h + 90) % 360, s, l),
            hsl: { h: (h + 90) % 360, s, l },
            name: "Tetradic 1"
          },
          {
            hex: hslToHex((h + 180) % 360, s, l),
            hsl: { h: (h + 180) % 360, s, l },
            name: "Tetradic 2"
          },
          {
            hex: hslToHex((h + 270) % 360, s, l),
            hsl: { h: (h + 270) % 360, s, l },
            name: "Tetradic 3"
          }
        ];
        break;

      case "monochromatic":
        colors = [
          {
            hex: hslToHex(h, s, Math.max(10, l - 30)),
            hsl: { h, s, l: Math.max(10, l - 30) },
            name: "Dark"
          },
          {
            hex: hslToHex(h, s, Math.max(20, l - 15)),
            hsl: { h, s, l: Math.max(20, l - 15) },
            name: "Medium Dark"
          },
          { ...baseColor },
          {
            hex: hslToHex(h, s, Math.min(85, l + 15)),
            hsl: { h, s, l: Math.min(85, l + 15) },
            name: "Light"
          },
          {
            hex: hslToHex(h, s, Math.min(95, l + 30)),
            hsl: { h, s, l: Math.min(95, l + 30) },
            name: "Very Light"
          }
        ];
        break;
    }

    setHarmonies(colors);
  };

  const drawColorWheel = (): void => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw color wheel
    for (let angle = 0; angle < 360; angle += 1) {
      const startAngle = (angle - 1) * Math.PI / 180;
      const endAngle = angle * Math.PI / 180;

      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.arc(centerX, centerY, radius * 0.6, endAngle, startAngle, true);
      ctx.closePath();

      const gradient = ctx.createLinearGradient(
        centerX + Math.cos(startAngle) * radius * 0.6,
        centerY + Math.sin(startAngle) * radius * 0.6,
        centerX + Math.cos(startAngle) * radius,
        centerY + Math.sin(startAngle) * radius
      );

      gradient.addColorStop(0, `hsl(${angle}, 100%, 50%)`);
      gradient.addColorStop(1, `hsl(${angle}, 100%, 50%)`);

      ctx.fillStyle = gradient;
      ctx.fill();
    }

    // Draw base color indicator
    const { h } = baseColor.hsl;
    const indicatorAngle = (h - 90) * Math.PI / 180;
    const indicatorRadius = radius * 0.8;
    const indicatorX = centerX + Math.cos(indicatorAngle) * indicatorRadius;
    const indicatorY = centerY + Math.sin(indicatorAngle) * indicatorRadius;

    ctx.beginPath();
    ctx.arc(indicatorX, indicatorY, 8, 0, 2 * Math.PI);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(indicatorX, indicatorY, 5, 0, 2 * Math.PI);
    ctx.fillStyle = baseColor.hex;
    ctx.fill();
  };

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>): void => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    const dx = x - centerX;
    const dy = y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance >= radius * 0.6 && distance <= radius) {
      let angle = Math.atan2(dy, dx) * 180 / Math.PI + 90;
      if (angle < 0) angle += 360;

      const newColor: Color = {
        hex: hslToHex(angle, baseColor.hsl.s, baseColor.hsl.l),
        hsl: { h: angle, s: baseColor.hsl.s, l: baseColor.hsl.l },
        name: "Base Color"
      };

      setBaseColor(newColor);
    }
  };

  const updateHSL = (property: 'h' | 's' | 'l', value: number): void => {
    const newHSL = { ...baseColor.hsl, [property]: value };
    const newColor: Color = {
      hex: hslToHex(newHSL.h, newHSL.s, newHSL.l),
      hsl: newHSL,
      name: "Base Color"
    };
    setBaseColor(newColor);
  };

  const copyToClipboard = async (hex: string, name: string): Promise<void> => {
    const success = await copyText(hex);
    if (success) {
      setCopiedColor(hex);
      toast.success(`Copied ${name}: ${hex}`);
      setTimeout(() => setCopiedColor(null), 2000);
    } else {
      toast.error("Failed to copy");
    }
  };

  const randomizeBaseColor = (): void => {
    const newColor: Color = {
      hex: hslToHex(
        Math.floor(Math.random() * 360),
        50 + Math.floor(Math.random() * 50),
        40 + Math.floor(Math.random() * 40)
      ),
      hsl: {
        h: Math.floor(Math.random() * 360),
        s: 50 + Math.floor(Math.random() * 50),
        l: 40 + Math.floor(Math.random() * 40)
      },
      name: "Base Color"
    };
    setBaseColor(newColor);
  };

  const downloadPalette = (): void => {
    const paletteData = {
      baseColor,
      harmony: selectedHarmony,
      colors: harmonies,
      createdAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(paletteData, null, 2)], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${selectedHarmony}-palette.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Palette downloaded successfully");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Color Wheel & Harmony Generator
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Create perfect color palettes using our interactive color wheel. Start with a base color, then explore complementary, analogous, triadic, and other harmonious color combinations that will make your designs stand out.
          </p>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Color Wheel */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Interactive Color Wheel</CardTitle>
              <Button size="sm" onClick={randomizeBaseColor}>
                <RotateCcw className="h-3 w-3 mr-2" />
                Random
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-center">
              <canvas
                ref={canvasRef}
                width={280}
                height={280}
                className="cursor-pointer"
                onClick={handleCanvasClick}
              />
            </div>
            
            {/* HSL Controls */}
            <div className="space-y-4">
              <div>
                <label className="text-sm mb-2 block">Hue: {Math.round(baseColor.hsl.h)}°</label>
                <Slider
                  value={[baseColor.hsl.h]}
                  onValueChange={([value]) => updateHSL('h', value)}
                  max={360}
                  step={1}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-sm mb-2 block">Saturation: {Math.round(baseColor.hsl.s)}%</label>
                <Slider
                  value={[baseColor.hsl.s]}
                  onValueChange={([value]) => updateHSL('s', value)}
                  max={100}
                  step={1}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-sm mb-2 block">Lightness: {Math.round(baseColor.hsl.l)}%</label>
                <Slider
                  value={[baseColor.hsl.l]}
                  onValueChange={([value]) => updateHSL('l', value)}
                  max={100}
                  step={1}
                  className="w-full"
                />
              </div>
            </div>

            {/* Base Color Display */}
            <div className="mt-6">
              <div
                className="w-full h-16 rounded-lg border-2 border-border mb-3"
                style={{ backgroundColor: baseColor.hex }}
              />
              <div className="flex items-center justify-between">
                <span className="text-sm">Base Color</span>
                <div className="flex items-center gap-2">
                  <code className="font-mono">{baseColor.hex}</code>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(baseColor.hex, baseColor.name)}
                  >
                    {copiedColor === baseColor.hex ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Color Harmonies */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Color Harmonies</CardTitle>
              <Button size="sm" onClick={downloadPalette}>
                <Download className="h-3 w-3 mr-2" />
                Download
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Harmony Selection */}
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(harmoniesConfig).map(([key, config]) => (
                <Button
                  key={key}
                  variant={selectedHarmony === key ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedHarmony(key as ColorHarmony)}
                  className="text-xs"
                >
                  {config.name}
                </Button>
              ))}
            </div>

            {/* Description */}
            <p className="text-sm text-muted-foreground">
              {harmoniesConfig[selectedHarmony].description}
            </p>

            {/* Color Palette */}
            <div className="space-y-3">
              {harmonies.map((color, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-lg border-2 border-border flex-shrink-0"
                    style={{ backgroundColor: color.hex }}
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">{color.name}</span>
                      <div className="flex items-center gap-2">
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
                    <div className="text-xs text-muted-foreground">
                      HSL({Math.round(color.hsl.h)}, {Math.round(color.hsl.s)}%, {Math.round(color.hsl.l)}%)
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Instructions */}
      <Card>
        <CardContent className="p-6">
          <div className="text-center">
            <h3 className="mb-4">How to Use the Color Wheel</h3>
            <div className="grid md:grid-cols-4 gap-4 text-sm text-muted-foreground">
              <div>
                <div className="w-8 h-8 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-2">
                  1
                </div>
                <p>Click on the color wheel or use sliders to select your base color</p>
              </div>
              <div>
                <div className="w-8 h-8 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-2">
                  2
                </div>
                <p>Choose a color harmony type that fits your design needs</p>
              </div>
              <div>
                <div className="w-8 h-8 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-2">
                  3
                </div>
                <p>Copy the generated harmonious colors for your project</p>
              </div>
              <div>
                <div className="w-8 h-8 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-2">
                  4
                </div>
                <p>Download the complete palette as a JSON file</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
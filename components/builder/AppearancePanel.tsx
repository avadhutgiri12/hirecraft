"use client";

import { useState } from "react";
import Image from "next/image";
import { Palette, Type, SlidersHorizontal, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import type { Resume, AppearanceSettings, TemplateConfig, TemplateLayoutConfig } from "@/lib/store/types";
import { ATS_SAFE_FONTS } from "@/lib/constants/fonts";

interface AppearancePanelProps {
  resume: Resume;
  appearance: AppearanceSettings;
  effectiveAppearance: AppearanceSettings & { layout: TemplateLayoutConfig };
  templates: TemplateConfig[];
  onAppearanceChange: (appearance: Partial<AppearanceSettings>) => void;
  onTemplateChange: (templateId: string) => void;
}

const accentColors = [
  { name: "Blue", value: "#1e40af" },
  { name: "Emerald", value: "#065f46" },
  { name: "Violet", value: "#5b21b6" },
  { name: "Rose", value: "#9f1239" },
  { name: "Amber", value: "#92400e" },
  { name: "Slate", value: "#334155" },
];

const fontSizes = [9, 10, 11, 12, 13, 14];
const lineHeights = [1.4, 1.5, 1.6, 1.7, 1.8];
const sectionSpacings = [8, 12, 16, 20, 24, 32];
const entrySpacings = [4, 8, 12, 16, 20, 24];

export function AppearancePanel({
  resume,
  appearance,
  effectiveAppearance,
  templates,
  onAppearanceChange,
  onTemplateChange,
}: AppearancePanelProps) {
  const [activeTab, setActiveTab] = useState<"colors" | "typography" | "spacing">("colors");
  const [customColor, setCustomColor] = useState(appearance.accentColor || "#1e40af");

  const fontFamilyValue = appearance.fontFamily ?? "Inter";
  const dateFormatValue = appearance.dateFormat ?? "MMM YYYY";

  const sectionIdx = sectionSpacings.indexOf(appearance.sectionSpacing);
  const entryIdx = entrySpacings.indexOf(appearance.entrySpacing);

  const fontSizeValue: number[] = [appearance.fontSize];
  const lineHeightValue: number[] = [appearance.lineHeight];
  const sectionSpacingValue: number[] = [sectionIdx >= 0 ? sectionIdx : 2];
  const entrySpacingValue: number[] = [entryIdx >= 0 ? entryIdx : 1];
  const marginsValue: number[] = [appearance.margins.top];

  return (
    <TooltipProvider>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5 text-blue-600" />
              Template
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {templates.map((template) => {
                const isActive = resume.templateId === template.id;
                const atsFriendly = template.category === "ats-friendly";
                return (
                  <Tooltip key={template.id}>
                    <TooltipTrigger
                      render={
                        <button
                          type="button"
                          onClick={() => onTemplateChange(template.id)}
                          className={`flex flex-col gap-2 p-2.5 rounded-lg border text-left transition-colors ${
                            isActive
                              ? "border-blue-600 bg-blue-50/70 ring-1 ring-blue-600"
                              : "border-neutral-200 bg-white hover:border-neutral-300"
                          }`}
                        />
                      }
                    >
                      <div className="w-full h-24 bg-neutral-100 rounded border border-neutral-200 relative overflow-hidden">
                        {template.thumbnail && (
                          <Image
                            src={template.thumbnail}
                            alt={`${template.name} template preview`}
                            width={210}
                            height={297}
                            unoptimized
                            className="w-full h-full object-cover"
                          />
                        )}
                        {isActive && (
                          <div className="absolute top-1.5 right-1.5 w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                            <Check className="w-3 h-3 text-white" />
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-neutral-900 truncate">{template.name}</p>
                        <Badge variant={atsFriendly ? "default" : "secondary"} className="text-[10px] mt-1">
                          {atsFriendly ? "ATS-Friendly" : "Designer"}
                        </Badge>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>{template.description}</TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="colors">
              <Palette className="h-4 w-4 mr-2" />
              Colors
            </TabsTrigger>
            <TabsTrigger value="typography">
              <Type className="h-4 w-4 mr-2" />
              Typography
            </TabsTrigger>
            <TabsTrigger value="spacing">
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              Spacing
            </TabsTrigger>
          </TabsList>

          <TabsContent value="colors" className="space-y-6 mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Accent Color</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div>
                  <Label className="block text-sm font-medium mb-3">Preset Colors</Label>
                  <div className="flex flex-wrap gap-3">
                    {accentColors.map((color) => {
                      const selected = appearance.accentColor?.toLowerCase() === color.value;
                      return (
                        <Tooltip key={color.value}>
                          <TooltipTrigger
                            render={
                              <button
                                type="button"
                                aria-label={`Select ${color.name} accent color`}
                                onClick={() => {
                                  onAppearanceChange({ accentColor: color.value });
                                  setCustomColor(color.value);
                                }}
                                className={`h-10 w-10 rounded-lg border-2 flex items-center justify-center transition-transform ${
                                  selected ? "border-neutral-900 scale-105" : "border-transparent"
                                }`}
                                style={{ backgroundColor: color.value }}
                              />
                            }
                          >
                            {selected && <Check className="w-5 h-5 text-white" />}
                          </TooltipTrigger>
                          <TooltipContent>{color.name}</TooltipContent>
                        </Tooltip>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <Label htmlFor="custom-accent-hex" className="block text-sm font-medium mb-2">
                    Custom Hex Color
                  </Label>
                  <div className="flex items-center gap-3">
                    <Input
                      type="color"
                      aria-label="Color picker"
                      value={/^#[0-9a-fA-F]{6}$/.test(customColor) ? customColor : "#1e40af"}
                      onChange={(e) => {
                        setCustomColor(e.target.value);
                        onAppearanceChange({ accentColor: e.target.value });
                      }}
                      className="w-12 h-10 p-1 rounded border cursor-pointer"
                    />
                    <Input
                      id="custom-accent-hex"
                      value={customColor}
                      onChange={(e) => {
                        setCustomColor(e.target.value);
                        if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) {
                          onAppearanceChange({ accentColor: e.target.value });
                        }
                      }}
                      placeholder="#1e40af"
                      className="max-w-[140px] font-mono text-sm"
                    />
                  </div>
                </div>

                <div className="p-3 bg-neutral-50 rounded-lg">
                  <Label className="block text-sm font-medium mb-2">Accent Applied To</Label>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { key: "headings", label: "Headings" },
                        { key: "borders", label: "Borders" },
                        { key: "bullets", label: "Bullets" },
                        { key: "sidebar", label: "Sidebar" },
                        { key: "header-band", label: "Header Band" },
                        { key: "shapes", label: "Shapes" },
                      ] as const
                    ).map((item) => {
                      const currentElements =
                        appearance.accentElements || effectiveAppearance.layout.accentElements;
                      const isEnabled = currentElements.includes(item.key);
                      return (
                        <Button
                          key={item.key}
                          type="button"
                          variant={isEnabled ? "default" : "outline"}
                          size="sm"
                          onClick={() => {
                            const next = isEnabled
                              ? currentElements.filter((e) => e !== item.key)
                              : [...currentElements, item.key];
                            onAppearanceChange({ accentElements: next });
                          }}
                        >
                          {item.label}
                        </Button>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="typography" className="space-y-6 mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Font Family</CardTitle>
              </CardHeader>
              <CardContent>
                <Select
                  value={fontFamilyValue}
                  onValueChange={(v) => {
                    if (v) onAppearanceChange({ fontFamily: v });
                  }}
                >
                  <SelectTrigger className="w-full max-w-xs">
                    <SelectValue placeholder="Select font" />
                  </SelectTrigger>
                  <SelectContent>
                    {ATS_SAFE_FONTS.map((font) => (
                      <SelectItem key={font.value} value={font.value}>
                        <span style={{ fontFamily: font.value }}>{font.label}</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-neutral-500 mt-2">
                  Curated ATS-safe fonts. PDF export maps sans-serif/serif cleanly to standard embedded PDF fonts.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Font Size &amp; Line Height</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div>
                  <Label className="block text-sm font-medium mb-2">
                    Base Font Size: {appearance.fontSize}pt
                  </Label>
                  <Slider
                    value={fontSizeValue}
                    onValueChange={(v) =>
                      onAppearanceChange({ fontSize: Array.isArray(v) ? v[0] : v })
                    }
                    min={9}
                    max={14}
                    step={1}
                  />
                  <div className="flex justify-between text-xs text-neutral-500 mt-1">
                    {fontSizes.map((size) => (
                      <span key={size}>{size}pt</span>
                    ))}
                  </div>
                </div>
                <div>
                  <Label className="block text-sm font-medium mb-2">
                    Line Height: {appearance.lineHeight}
                  </Label>
                  <Slider
                    value={lineHeightValue}
                    onValueChange={(v) =>
                      onAppearanceChange({
                        lineHeight: Number((Array.isArray(v) ? v[0] : v).toFixed(1)),
                      })
                    }
                    min={1.4}
                    max={1.8}
                    step={0.1}
                  />
                  <div className="flex justify-between text-xs text-neutral-500 mt-1">
                    {lineHeights.map((h) => (
                      <span key={h}>{h}</span>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Date Format</CardTitle>
              </CardHeader>
              <CardContent>
                <Select
                  value={dateFormatValue}
                  onValueChange={(v) => {
                    if (v) {
                      onAppearanceChange({
                        dateFormat: v as AppearanceSettings["dateFormat"],
                      });
                    }
                  }}
                >
                  <SelectTrigger className="w-full max-w-xs">
                    <SelectValue placeholder="Select format" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MMM YYYY">Jan 2026</SelectItem>
                    <SelectItem value="MM/YYYY">01/2026</SelectItem>
                    <SelectItem value="YYYY-MM">2026-01</SelectItem>
                    <SelectItem value="MMMM YYYY">January 2026</SelectItem>
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="spacing" className="space-y-6 mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Spacing &amp; Page Margins</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label className="block text-sm font-medium mb-2">
                    Gap Between Sections: {appearance.sectionSpacing}px
                  </Label>
                  <Slider
                    value={sectionSpacingValue}
                    onValueChange={(v) => {
                      const idx = Array.isArray(v) ? v[0] : v;
                      onAppearanceChange({ sectionSpacing: sectionSpacings[idx] ?? 16 });
                    }}
                    min={0}
                    max={sectionSpacings.length - 1}
                    step={1}
                  />
                  <div className="flex justify-between text-xs text-neutral-500 mt-1">
                    {sectionSpacings.map((s) => (
                      <span key={s}>{s}px</span>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="block text-sm font-medium mb-2">
                    Gap Between Entries: {appearance.entrySpacing}px
                  </Label>
                  <Slider
                    value={entrySpacingValue}
                    onValueChange={(v) => {
                      const idx = Array.isArray(v) ? v[0] : v;
                      onAppearanceChange({ entrySpacing: entrySpacings[idx] ?? 8 });
                    }}
                    min={0}
                    max={entrySpacings.length - 1}
                    step={1}
                  />
                  <div className="flex justify-between text-xs text-neutral-500 mt-1">
                    {entrySpacings.map((s) => (
                      <span key={s}>{s}px</span>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="block text-sm font-medium mb-2">
                    Margins: {appearance.margins.top}pt ({(appearance.margins.top / 25.4).toFixed(2)}in)
                  </Label>
                  <Slider
                    value={marginsValue}
                    onValueChange={(v) => {
                      const val = Array.isArray(v) ? v[0] : v;
                      onAppearanceChange({
                        margins: { top: val, bottom: val, left: val, right: val },
                      });
                    }}
                    min={12}
                    max={36}
                    step={4}
                  />
                  <div className="flex justify-between text-xs text-neutral-500 mt-1">
                    {[12, 16, 20, 24, 28, 32, 36].map((m) => (
                      <span key={m}>{m}pt</span>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </TooltipProvider>
  );
}

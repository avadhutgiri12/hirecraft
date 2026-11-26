"use client";

import { useState } from "react";
import { Palette, Type, SlidersHorizontal, Maximize, Minimize, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";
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
  { name: "Blue", value: "#1e40af", light: "#dbeafe" },
  { name: "Emerald", value: "#065f46", light: "#d1fae5" },
  { name: "Violet", value: "#5b21b6", light: "#ede9fe" },
  { name: "Rose", value: "#9f1239", light: "#fce7f3" },
  { name: "Amber", value: "#92400e", light: "#fef3c7" },
  { name: "Slate", value: "#334155", light: "#e2e8f0" },
];

const fontSizes = [9, 10, 11, 12, 13, 14];
const lineHeights = [1.4, 1.5, 1.6, 1.7, 1.8];
const sectionSpacings = [8, 12, 16, 20, 24, 32]; // in px
const entrySpacings = [4, 8, 12, 16, 20, 24]; // in px

export function AppearancePanel({
  resume,
  appearance,
  effectiveAppearance,
  templates,
  onAppearanceChange,
  onTemplateChange,
}: AppearancePanelProps) {
  const [activeTab, setActiveTab] = useState<"template" | "colors" | "typography" | "spacing">("template");
  const [customColor, setCustomColor] = useState(appearance.accentColor || "#1e40af");

  const currentAccent = accentColors.find((c) => c.value === appearance.accentColor) || accentColors[0];

  // Convert px to rem for display
  const pxToRem = (px: number) => `${px / 16}rem`;

  // Type-narrowed values for Select components - explicitly typed with type assertion
  const fontFamilyValue = (appearance.fontFamily ?? "Inter") as string;
  const dateFormatValue = (appearance.dateFormat ?? "MMM YYYY") as "MMM YYYY" | "MM/YYYY" | "YYYY-MM" | "MMMM YYYY";

  // Slider values - need to be arrays for @base-ui/react Slider
  const fontSizeValue: number[] = [appearance.fontSize];
  const lineHeightValue: number[] = [appearance.lineHeight];
  const sectionSpacingValue: number[] = [sectionSpacings.indexOf(appearance.sectionSpacing)];
  const entrySpacingValue: number[] = [entrySpacings.indexOf(appearance.entrySpacing)];
  const marginsValue: number[] = [appearance.margins.top];

  return (
    <TooltipProvider>
      <div className="space-y-6">
        {/* Template Picker */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5 text-blue-600" />
              Template
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {templates.map((template) => {
                const isActive = resume.templateId === template.id;
                const isATSFriendly = ["classic", "minimal", "modern"].includes(template.id);
                return (
                  <Tooltip key={template.id}>
                    <TooltipTrigger>
                      <Button
                        variant={isActive ? "default" : "outline"}
                        className="h-24 flex-col gap-2 p-3"
                        onClick={() => onTemplateChange(template.id)}
                      >
                        <div className="w-full h-16 bg-neutral-100 rounded border relative overflow-hidden" style={{ borderColor: isActive ? currentAccent.value : "transparent" }}>
                          {/* Mini template preview */}
                          <div className="absolute inset-0 p-1" style={{ fontSize: "4px", lineHeight: "1.2" }}>
                            <div className="h-2 bg-blue-600 rounded mb-1" style={{ width: "60%" }} />
                            <div className="h-1 bg-neutral-400 rounded mb-1" style={{ width: "40%" }} />
                            <div className="h-1 bg-neutral-400 rounded mb-1" style={{ width: "80%" }} />
                            <div className="h-3 bg-neutral-200 rounded" style={{ width: "100%" }} />
                          </div>
                          {isActive && (
                            <div className="absolute top-1 right-1 w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                              <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          )}
                        </div>
                        <div className="text-center w-full">
                          <p className="text-xs font-medium truncate">{template.name}</p>
                          <Badge variant={isATSFriendly ? "default" : "secondary"} className="text-[10px]">
                            {isATSFriendly ? "ATS-Friendly" : "Designer"}
                          </Badge>
                        </div>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>{template.description}</TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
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

          {/* Colors Tab */}
          <TabsContent value="colors" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="h-5 w-5 text-blue-600" />
                  Accent Color
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Preset Colors */}
                <div>
                  <Label className="block text-sm font-medium mb-3">Preset Colors</Label>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                    {accentColors.map((color) => (
                      <Tooltip key={color.value}>
                        <TooltipTrigger>
                          <Button
                            variant={appearance.accentColor === color.value ? "default" : "outline"}
                            className="h-12 w-12 p-0 relative"
                            onClick={() => {
                              onAppearanceChange({ accentColor: color.value });
                              setCustomColor(color.value);
                            }}
                            style={{ backgroundColor: color.value }}
                          >
                            {appearance.accentColor === color.value && (
                              <span className="absolute inset-0 flex items-center justify-center">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                              </span>
                            )}
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>{color.name}</TooltipContent>
                      </Tooltip>
                    ))}
                  </div>
                </div>

                {/* Custom Color Picker */}
                <div>
                  <Label className="block text-sm font-medium mb-3">Custom Color</Label>
                  <div className="flex items-center gap-4">
                    <Input
                      type="color"
                      value={customColor}
                      onChange={(e) => {
                        setCustomColor(e.target.value);
                        onAppearanceChange({ accentColor: e.target.value });
                      }}
                      className="w-12 h-12 rounded border cursor-pointer"
                    />
                    <Input
                      value={customColor}
                      onChange={(e) => {
                        if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) {
                          setCustomColor(e.target.value);
                          onAppearanceChange({ accentColor: e.target.value });
                        }
                      }}
                      placeholder="#1e40af"
                      className="flex-1 max-w-xs font-mono text-sm"
                    />
                    <div className="w-8 h-8 rounded border" style={{ backgroundColor: customColor }} />
                  </div>
                </div>

                {/* Accent Application Preview */}
                <div className="p-3 bg-neutral-50 rounded-lg">
                  <Label className="block text-sm font-medium mb-2">Accent Applied To</Label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { key: "headings", label: "Headings" },
                      { key: "borders", label: "Borders" },
                      { key: "bullets", label: "Bullets" },
                      { key: "sidebar", label: "Sidebar" },
                      { key: "header-band", label: "Header Band" },
                      { key: "shapes", label: "Shapes" },
                    ].map((item) => {
                      const isEnabled = effectiveAppearance.layout.accentElements.includes(item.key as "headings" | "borders" | "bullets" | "sidebar" | "header-band" | "shapes");
                      return (
                        <Tooltip key={item.key}>
                          <TooltipTrigger>
                            <Button
                              variant={isEnabled ? "default" : "outline"}
                              size="sm"
                              onClick={() => {
                                const newElements = isEnabled
                                  ? effectiveAppearance.layout.accentElements.filter((e) => e !== item.key)
                                  : [...effectiveAppearance.layout.accentElements, item.key] as ("headings" | "borders" | "bullets" | "sidebar" | "header-band" | "shapes")[];
                                onAppearanceChange({ accentElements: newElements });
                              }}
                            >
                              {item.label}
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Toggle {item.label.toLowerCase()} accent</TooltipContent>
                        </Tooltip>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Typography Tab */}
          <TabsContent value="typography" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Type className="h-5 w-5 text-blue-600" />
                  Font Family
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={fontFamilyValue} onValueChange={(v) => { if (v) onAppearanceChange({ fontFamily: v }); }}>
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
                <p className="text-xs text-neutral-500 mt-2">All fonts are ATS-safe and widely available across systems.</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Font Size & Line Height</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="block text-sm font-medium mb-2">Base Font Size: {appearance.fontSize}pt</Label>
                  <Slider
                    value={fontSizeValue}
                    onValueChange={(v) => {
                      const value = Array.isArray(v) ? v[0] : v;
                      onAppearanceChange({ fontSize: value });
                    }}
                    min={9}
                    max={14}
                    step={1}
                  />
                  <div className="flex justify-between text-xs text-neutral-500 mt-1">
                    {fontSizes.map((size) => <span key={size}>{size}pt</span>)}
                  </div>
                </div>
                <div>
                  <Label className="block text-sm font-medium mb-2">Line Height: {appearance.lineHeight}</Label>
                  <Slider
                    value={lineHeightValue}
                    onValueChange={(v) => {
                      const value = Array.isArray(v) ? v[0] : v;
                      onAppearanceChange({ lineHeight: value });
                    }}
                    min={1.4}
                    max={1.8}
                    step={0.1}
                  />
                  <div className="flex justify-between text-xs text-neutral-500 mt-1">
                    {lineHeights.map((h) => <span key={h}>{h}</span>)}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Date Format</CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={dateFormatValue} onValueChange={(v) => { if (v) onAppearanceChange({ dateFormat: v }); }}>
                  <SelectTrigger className="w-full max-w-xs">
                    <SelectValue placeholder="Select format" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MMM YYYY">Jan 2024</SelectItem>
                    <SelectItem value="MM/YYYY">01/2024</SelectItem>
                    <SelectItem value="YYYY-MM">2024-01</SelectItem>
                    <SelectItem value="MMMM YYYY">January 2024</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-neutral-500 mt-2">How dates appear in Experience, Education, and Projects sections.</p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Spacing Tab */}
          <TabsContent value="spacing" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Section Spacing</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="block text-sm font-medium mb-2">Gap Between Sections: {pxToRem(appearance.sectionSpacing)}</Label>
                  <Slider
                    value={sectionSpacingValue}
                    onValueChange={(v) => {
                      const value = Array.isArray(v) ? v[0] : v;
                      onAppearanceChange({ sectionSpacing: sectionSpacings[value] });
                    }}
                    min={0}
                    max={sectionSpacings.length - 1}
                    step={1}
                  />
                  <div className="flex justify-between text-xs text-neutral-500 mt-1">
                    {sectionSpacings.map((s) => <span key={s}>{pxToRem(s)}</span>)}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Entry Spacing</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="block text-sm font-medium mb-2">Gap Between Entries: {pxToRem(appearance.entrySpacing)}</Label>
                  <Slider
                    value={entrySpacingValue}
                    onValueChange={(v) => {
                      const value = Array.isArray(v) ? v[0] : v;
                      onAppearanceChange({ entrySpacing: entrySpacings[value] });
                    }}
                    min={0}
                    max={entrySpacings.length - 1}
                    step={1}
                  />
                  <div className="flex justify-between text-xs text-neutral-500 mt-1">
                    {entrySpacings.map((s) => <span key={s}>{pxToRem(s)}</span>)}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Page Margins</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="block text-sm font-medium mb-2">
                    Margins: {appearance.margins.top / 25.4}in (all sides)
                  </Label>
                  <Slider
                    value={marginsValue}
                    onValueChange={(v) => {
                      const value = Array.isArray(v) ? v[0] : v;
                      onAppearanceChange({ margins: { top: value, bottom: value, left: value, right: value } });
                    }}
                    min={12}
                    max={36}
                    step={4}
                  />
                  <div className="flex justify-between text-xs text-neutral-500 mt-1">
                    {[12, 16, 20, 24, 28, 32, 36].map((m) => <span key={m}>{m / 25.4}in</span>)}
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
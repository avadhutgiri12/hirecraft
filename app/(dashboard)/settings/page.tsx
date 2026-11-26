"use client";

import { useState } from "react";
import { CheckCircle, Eye, EyeOff, KeyRound, Shield, Trash2, XCircle } from "lucide-react";
import { useAIStore, selectProviders, selectActiveProvider } from "@/lib/store/aiSettingsStore";
import { useResumeStore } from "@/lib/store/resumeStore";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/toast";

export default function SettingsPage() {
  const providers = useAIStore(selectProviders);
  const activeProviderId = useAIStore(selectActiveProvider)?.id || null;
  const updateProvider = useAIStore((state) => state.updateProvider);
  const setActiveProvider = useAIStore((state) => state.setActiveProvider);
  const removeProviderKey = useAIStore((state) => state.removeProviderKey);
  const clearAllAIData = useAIStore((state) => state.clearAllData);
  const testProviderConnection = useAIStore((state) => state.testProviderConnection);
  const clearAllResumes = useResumeStore((state) => state.clearAllResumes);

  const [showKey, setShowKey] = useState<Record<string, boolean>>({});
  const [testing, setTesting] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, { success: boolean; error?: string }>>({});

  const handleTestConnection = async (providerId: string) => {
    setTesting(providerId);
    try {
      const result = await testProviderConnection(providerId);
      setTestResults((prev) => ({ ...prev, [providerId]: result }));
      if (result.success) {
        toast.add({ type: "success", title: "Connection verified" });
      }
    } finally {
      setTesting(null);
    }
  };

  const handleRemoveKey = (providerId: string) => {
    const name = providers.find((p) => p.id === providerId)?.name || providerId;
    if (confirm(`Remove API key for ${name}?`)) {
      removeProviderKey(providerId);
      setTestResults((prev) => {
        const next = { ...prev };
        delete next[providerId];
        return next;
      });
      toast.add({ type: "success", title: `Removed API key for ${name}` });
    }
  };

  const handleClearAll = () => {
    if (confirm("This will permanently delete ALL resumes and ALL API keys stored in your browser. Continue?")) {
      clearAllAIData();
      clearAllResumes();
      setTestResults({});
      toast.add({ type: "success", title: "All HireCraft data cleared" });
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-neutral-900">Settings</h1>
        <p className="text-neutral-600 mt-1">
          Configure optional bring-your-own-key AI providers and manage your local browser data.
        </p>
      </div>

      <Alert className="border-blue-200 bg-blue-50 text-blue-900">
        <Shield className="h-4 w-4 text-blue-600" />
        <AlertDescription>
          <strong>Privacy:</strong> Your resumes and API keys never leave your browser. AI requests go directly from your browser to the provider you choose — there is no HireCraft backend or proxy.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-blue-600" />
            AI Providers (Optional)
          </CardTitle>
          <CardDescription>
            Add an API key for any provider below and select it as your active provider. You can edit the model ID freely.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {providers.map((provider) => {
            const hasKey = !!provider.apiKey.trim();
            const isActive = activeProviderId === provider.id;
            const testResult = testResults[provider.id];

            return (
              <div
                key={provider.id}
                className={`border rounded-lg p-4 transition-colors ${
                  isActive ? "border-blue-400 bg-blue-50/60" : "border-neutral-200 bg-white"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-neutral-900 truncate">{provider.name}</h3>
                      {isActive && <Badge className="text-xs">Active</Badge>}
                    </div>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      Model: {provider.model || "Not set"}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant={isActive ? "default" : "outline"}
                    onClick={() => setActiveProvider(isActive ? null : provider.id)}
                    aria-pressed={isActive}
                  >
                    {isActive ? "Selected" : "Use Provider"}
                  </Button>
                </div>

                <div className="mt-4 space-y-4 pt-4 border-t border-neutral-200">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor={`api-key-${provider.id}`} className="block text-sm font-medium mb-1.5">
                        API Key
                      </Label>
                      <div className="relative">
                        <Input
                          id={`api-key-${provider.id}`}
                          type={showKey[provider.id] ? "text" : "password"}
                          value={provider.apiKey}
                          placeholder={hasKey ? "••••••••" : "Paste your API key"}
                          onChange={(e) => updateProvider(provider.id, { apiKey: e.target.value })}
                          className="pr-10"
                          autoComplete="off"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowKey((prev) => ({ ...prev, [provider.id]: !prev[provider.id] }))
                          }
                          aria-label={showKey[provider.id] ? "Hide API key" : "Show API key"}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 p-1"
                        >
                          {showKey[provider.id] ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor={`model-${provider.id}`} className="block text-sm font-medium mb-1.5">
                        Model ID
                      </Label>
                      <Input
                        id={`model-${provider.id}`}
                        value={provider.model}
                        onChange={(e) => updateProvider(provider.id, { model: e.target.value })}
                        placeholder="Enter model ID"
                      />
                    </div>

                    {provider.id === "custom" && (
                      <div className="md:col-span-2">
                        <Label htmlFor={`base-url-${provider.id}`} className="block text-sm font-medium mb-1.5">
                          Base URL (OpenAI-Compatible)
                        </Label>
                        <Input
                          id={`base-url-${provider.id}`}
                          value={provider.baseUrl || ""}
                          onChange={(e) => updateProvider(provider.id, { baseUrl: e.target.value })}
                          placeholder="https://api.example.com/v1"
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleTestConnection(provider.id)}
                      disabled={testing === provider.id || !hasKey}
                    >
                      {testing === provider.id ? "Testing..." : "Test Connection"}
                    </Button>

                    {hasKey && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveKey(provider.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 gap-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove Key
                      </Button>
                    )}

                    {testResult && (
                      <Alert
                        className={`flex-1 min-w-[220px] ${
                          testResult.success
                            ? "border-green-200 bg-green-50 text-green-800"
                            : "border-red-200 bg-red-50 text-red-800"
                        }`}
                      >
                        {testResult.success ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-600" />
                        )}
                        <AlertDescription className="text-sm">
                          {testResult.success ? "Connection successful!" : testResult.error || "Connection failed"}
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          <Separator className="my-4" />
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h4 className="font-medium text-neutral-900">Danger Zone</h4>
              <p className="text-sm text-neutral-500">
                Permanently delete all saved resumes, API keys, and AI settings from this browser.
              </p>
            </div>
            <Button variant="destructive" onClick={handleClearAll} className="shrink-0">
              Clear All HireCraft Data
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="border-neutral-200 bg-neutral-50">
        <CardContent className="pt-6">
          <h3 className="font-semibold text-neutral-900 mb-3">How AI Works in HireCraft</h3>
          <ul className="space-y-2 text-sm text-neutral-600 list-disc ml-5">
            <li>Your API keys are stored only in browser localStorage under a separate key from your resumes.</li>
            <li>AI requests go directly from your browser to the provider — no server proxy.</li>
            <li>AI features are 100% optional — the full builder, templates, ATS score, and exports work without a key.</li>
            <li>Custom endpoints must allow browser CORS requests to work directly from the client.</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

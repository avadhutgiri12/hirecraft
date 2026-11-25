"use client";

import { useState } from "react";
import { useAIStore, selectProviders, selectActiveProvider } from "@/lib/store/aiSettingsStore";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function SettingsPage() {
  const providers = useAIStore(selectProviders);
  const activeProviderId = useAIStore(selectActiveProvider)?.id || null;
  const updateProvider = useAIStore((state) => state.updateProvider);
  const setActiveProvider = useAIStore((state) => state.setActiveProvider);
  const removeProviderKey = useAIStore((state) => state.removeProviderKey);
  const clearAllData = useAIStore((state) => state.clearAllData);
  const testProviderConnection = useAIStore((state) => state.testProviderConnection);

  const [showKey, setShowKey] = useState<Record<string, boolean>>({});
  const [testing, setTesting] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, { success: boolean; error?: string }>>({});

  const handleTestConnection = async (providerId: string) => {
    setTesting(providerId);
    try {
      const result = await testProviderConnection(providerId);
      setTestResults((prev) => ({ ...prev, [providerId]: result }));
    } finally {
      setTesting(null);
    }
  };

  const handleRemoveKey = (providerId: string) => {
    if (confirm(`Remove API key for ${providers.find(p => p.id === providerId)?.name}?`)) {
      removeProviderKey(providerId);
      setTestResults((prev) => { const next = { ...prev }; delete next[providerId]; return next; });
    }
  };

  const handleClearAll = () => {
    if (confirm("This will remove ALL API keys and reset AI settings. Continue?")) {
      clearAllData();
      setTestResults({});
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-neutral-900">Settings</h1>
        <p className="text-neutral-600 mt-1">Configure AI providers and manage your data.</p>
      </div>

      <Alert className="border-blue-200 bg-blue-50 text-blue-800">
        <AlertDescription className="flex items-center gap-2">
          <strong>Privacy:</strong> Your resumes and API keys never leave your browser.
          AI requests go directly from your browser to the provider you choose - we never see your keys or content.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>AI Providers</CardTitle>
          <CardDescription>
            Add your API keys to enable AI features.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {providers.map((provider) => {
            const hasKey = !!provider.apiKey;
            const isActive = activeProviderId === provider.id;
            const testResult = testResults[provider.id];

            return (
              <div key={provider.id} className={`border rounded-lg p-4 ${isActive ? "border-blue-300 bg-blue-50" : "border-neutral-200"}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <span className="text-xl">{provider.id === "gemini" ? "🧠" : provider.id === "openai" ? "⚡" : provider.id === "anthropic" ? "🛡️" : provider.id === "groq" ? "🤖" : provider.id === "openrouter" ? "🌐" : "🔧"}</span>
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-medium text-neutral-900 truncate">{provider.name}</h3>
                      <p className="text-sm text-neutral-500 mt-1">Model: {provider.model || "Not set"}</p>
                    </div>
                  </div>
                  <RadioGroup value={isActive ? "active" : "inactive"} onValueChange={(val) => val === "active" && setActiveProvider(provider.id)}>
                    <RadioGroupItem value="active" className="translate-y-0.5" />
                  </RadioGroup>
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
                          placeholder={hasKey ? "••••••••" : "Enter your API key"}
                          onChange={(e) => updateProvider(provider.id, { apiKey: e.target.value })}
                          className="pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowKey((prev) => ({ ...prev, [provider.id]: !prev[provider.id] }))}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                        >
                          {showKey[provider.id] ? "🙈" : "👁️"}
                        </button>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor={`model-${provider.id}`} className="block text-sm font-medium mb-1.5">
                        Model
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
                          Base URL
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
                    <Button variant="outline" size="sm" onClick={() => handleTestConnection(provider.id)} disabled={testing === provider.id || !provider.apiKey}>
                      {testing === provider.id ? "Testing..." : "Test Connection"}
                    </Button>

                    {testResult && (
                      <Alert className={`flex-1 min-w-[200px] ${testResult.success ? "border-green-200 bg-green-50 text-green-800" : "border-red-200 bg-red-50 text-red-800"}`} variant="destructive">
                        <AlertDescription className="flex items-center gap-2 text-sm">
                          {testResult.success ? "✓" : "✗"} {testResult.success ? "Connection successful!" : testResult.error || "Connection failed"}
                        </AlertDescription>
                      </Alert>
                    )}

                    {hasKey && (
                      <Button variant="ghost" size="sm" onClick={() => handleRemoveKey(provider.id)} className="text-red-600 hover:text-red-700 hover:bg-red-50">
                        Remove Key
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          <Separator className="my-4" />
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-neutral-900">Danger Zone</h4>
              <p className="text-sm text-neutral-500">Permanently delete all AI provider keys and reset settings.</p>
            </div>
            <Button variant="destructive" onClick={handleClearAll}>
              Clear All HireCraft Data
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="border-neutral-200 bg-neutral-50">
        <CardContent className="pt-6">
          <h3 className="font-semibold text-neutral-900 mb-3">How AI Works in HireCraft</h3>
          <ul className="space-y-2 text-sm text-neutral-600">
            <li>Your API keys are stored only in your browser localStorage</li>
            <li>AI requests go directly from your browser to the provider - no proxy</li>
            <li>We never see your keys, resume content, or job descriptions</li>
            <li>AI features are 100% optional - the full builder works without any key</li>
            <li>Use any provider: Gemini, OpenAI, Anthropic, Groq, OpenRouter, or custom OpenAI-compatible endpoint</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
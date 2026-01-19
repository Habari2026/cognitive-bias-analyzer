'use client';

import React, { useState, useEffect } from 'react';

interface Finding {
  bias: string;
  passage: string;
  explanation: string;
  suggestion: string;
}

interface Analysis {
  summary: string;
  strengths: string[];
  findings: Finding[];
  overallRisk: 'low' | 'medium' | 'high';
  reflection_questions: string[];
}

const BIASES = [
  { id: 1, name: "Confirmation bias", description: "Focusing only on information that supports existing views", countermeasure: "Stress test your beliefs. Try to disprove your leading hypothesis rather than confirm it. Ask: what evidence would change my mind?" },
  { id: 2, name: "Hindsight bias", description: "Overestimating the predictability of past events", countermeasure: "Write down predictions before outcomes are known. Consciously imagine alternative paths that were possible." },
  { id: 3, name: "Outcome bias", description: "Judging decisions by results rather than process quality", countermeasure: "Evaluate the decision-making process separately from outcomes. Good processes can yield bad results due to chance." },
  { id: 4, name: "Availability bias", description: "Overweighting easily recalled information", countermeasure: "Consider the base rate and long-term trends. Ask: am I giving this weight because it's important or because it's recent/vivid?" },
  { id: 5, name: "Anchoring", description: "Over-relying on the first information received", countermeasure: "Diversify your sources and treat them equally. Re-evaluate questions using standardized procedures." },
  { id: 6, name: "Overconfidence bias", description: "Overestimating knowledge and predictive ability", countermeasure: "Show intellectual modesty. Seek feedback. Ask: what are the limits of what I actually know here?" },
  { id: 7, name: "Sunk cost fallacy", description: "Continuing failing efforts because of prior investment", countermeasure: "Focus on current and future costs/benefits, not work already done. Seek outside advice from someone without investment in the project." },
  { id: 8, name: "Absence of evidence", description: "Ignoring missing information", countermeasure: "Ask yourself what you know AND what you don't know. Make knowledge gaps explicit. Consider: what data would I need to be confident?" },
  { id: 9, name: "Failure of imagination", description: "Dismissing unlikely but possible scenarios", countermeasure: "Use scenario techniques to explore unlikely futures. Foster creative thinking. Ask: what would surprise me?" },
  { id: 10, name: "Mirror imaging", description: "Assuming others think like us", countermeasure: "Test assumptions about others' motivations. Get peer review from people with different perspectives. Ask: what would be rational from THEIR viewpoint?" },
  { id: 11, name: "Groupthink", description: "Conforming to perceived group consensus", countermeasure: "Form diverse groups. Involve external experts. Create space for dissent. Let the most junior person speak first." },
  { id: 12, name: "Bandwagon effect", description: "Following the majority uncritically", countermeasure: "Slow down the decision-making process. Use devil's advocate exercises. Ask: am I agreeing because it's right or because others agree?" },
  { id: 13, name: "Authority bias", description: "Over-trusting authority figures regardless of their expertise", countermeasure: "Critically examine statements by authority figures. Create distance before deciding. Ask: is this person actually expert in THIS domain?" },
  { id: 14, name: "Base rate fallacy", description: "Ignoring statistical frequencies in favor of anecdotes", countermeasure: "Start with base rates before examining individual cases. Ask: how often does this typically happen?" },
  { id: 15, name: "Conjunction fallacy", description: "Thinking combined events are more likely than single events", countermeasure: "Think statistically. Slow down. Remember: adding conditions can only decrease probability, never increase it." },
  { id: 16, name: "Survivorship bias", description: "Only seeing successful outcomes, not failures", countermeasure: "Ask what data might be missing. Research the failures, not just the successes. Ask: who tried this and failed?" },
  { id: 17, name: "Clustering illusion", description: "Seeing patterns in random data", countermeasure: "Be open to coincidence as an explanation. Improve statistical reasoning. Ask: could this be random?" },
  { id: 18, name: "Perceived centralized control", description: "Assuming deliberate coordination behind events", countermeasure: "Consider alternative explanations including chance, incompetence, and unintended consequences. Ask: does this require a conspiracy, or could it emerge naturally?" }
];

const SAMPLE_TEXTS = {
  strategic: `Our Q3 results clearly demonstrate that our strategy is working. Revenue increased 12% year-over-year, validating the decisions we made last year. Every analyst we consulted agrees this trajectory will continue. The competition has failed to adapt, and industry experts confirm we're positioned to dominate the market. Given our track record of success, we're confident our expansion into Asia will succeed just as our European expansion did.`,
  opinion: `The recent policy changes are obviously the result of coordinated lobbying by special interests. Everyone I've talked to agrees this was a mistake. The fact that similar policies failed in the 1990s proves they'll fail again now. The other side simply doesn't understand basic economics—if they thought about it rationally, they'd reach the same conclusions we have.`
};

const SYSTEM_PROMPT = `You are an expert analyst trained in cognitive bias detection, based on the Swiss Federal Intelligence Service's Cognitive Biases Handbook (2024). Your task is to analyze text for potential cognitive biases.

For each bias you identify, provide:
1. The specific bias name (from the 18 FIS-catalogued biases)
2. The relevant passage or pattern in the text
3. A brief explanation of why this might indicate the bias
4. A constructive suggestion based on FIS countermeasures

The 18 biases to check for are:
1. Confirmation bias - focusing only on supporting information
2. Hindsight bias - overestimating past predictability
3. Outcome bias - judging decisions by results not process
4. Availability bias - overweighting easily recalled info
5. Anchoring - over-relying on first information
6. Overconfidence bias - overestimating knowledge
7. Sunk cost fallacy - continuing due to prior investment
8. Absence of evidence - ignoring missing information
9. Failure of imagination - dismissing unlikely scenarios
10. Mirror imaging - assuming others think like us
11. Groupthink - conforming to group consensus
12. Bandwagon effect - following the majority
13. Authority bias - over-trusting authority figures
14. Base rate fallacy - ignoring statistical frequencies
15. Conjunction fallacy - thinking combined events more likely
16. Survivorship bias - only seeing successes
17. Clustering illusion - seeing patterns in randomness
18. Perceived centralized control - assuming deliberate coordination

Be constructive, not critical. Frame findings as "considerations" or "questions to explore" rather than accusations. If the text shows good epistemic practices (acknowledging uncertainty, considering counterarguments, citing base rates), note these as strengths.

Respond in JSON format only, with no additional text before or after:
{
  "summary": "Brief overall assessment (2-3 sentences)",
  "strengths": ["List of epistemic strengths observed, if any"],
  "findings": [
    {
      "bias": "Bias name",
      "passage": "Relevant quote or description",
      "explanation": "Why this might indicate the bias",
      "suggestion": "Constructive countermeasure"
    }
  ],
  "overallRisk": "low|medium|high",
  "reflection_questions": ["2-3 questions the author might ask themselves"]
}`;

const API_KEY_STORAGE_KEY = 'cognitive-bias-analyzer-api-key';

export default function BiasAnalyzer() {
  const [apiKey, setApiKey] = useState<string>('');
  const [apiKeyInput, setApiKeyInput] = useState<string>('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [keyStatus, setKeyStatus] = useState<'untested' | 'testing' | 'valid' | 'invalid'>('untested');
  const [inputText, setInputText] = useState('');
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'analyze' | 'reference' | 'quickref' | 'setup' | 'about'>('analyze');

  // Load API key from localStorage on mount
  useEffect(() => {
    const savedKey = localStorage.getItem(API_KEY_STORAGE_KEY);
    if (savedKey) {
      setApiKey(savedKey);
      setApiKeyInput(savedKey);
      setKeyStatus('valid');
    }
  }, []);

  const saveApiKey = () => {
    if (apiKeyInput.trim()) {
      localStorage.setItem(API_KEY_STORAGE_KEY, apiKeyInput.trim());
      setApiKey(apiKeyInput.trim());
      setKeyStatus('untested');
    }
  };

  const clearApiKey = () => {
    localStorage.removeItem(API_KEY_STORAGE_KEY);
    setApiKey('');
    setApiKeyInput('');
    setKeyStatus('untested');
  };

  const testApiKey = async () => {
    if (!apiKeyInput.trim()) {
      setKeyStatus('invalid');
      return;
    }

    setKeyStatus('testing');

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKeyInput.trim(),
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 10,
          messages: [{ role: 'user', content: 'Say "OK"' }],
        }),
      });

      if (response.ok) {
        setKeyStatus('valid');
        saveApiKey();
      } else {
        setKeyStatus('invalid');
      }
    } catch (err) {
      setKeyStatus('invalid');
    }
  };

  const analyzeText = async () => {
    if (!inputText.trim()) {
      setError('Please enter some text to analyze.');
      return;
    }

    if (!apiKey) {
      setError('Please add your API key in the Setup tab first.');
      setActiveTab('setup');
      return;
    }

    setLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 2000,
          system: SYSTEM_PROMPT,
          messages: [
            {
              role: 'user',
              content: `Please analyze the following text for potential cognitive biases:\n\n---\n${inputText}\n---`,
            },
          ],
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          setError('Invalid API key. Please check your key in the Setup tab.');
          setKeyStatus('invalid');
        } else {
          setError(data.error?.message || 'Failed to analyze text. Please try again.');
        }
        return;
      }

      if (data.content && data.content[0] && data.content[0].text) {
        const responseText = data.content[0].text;
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);

        if (jsonMatch) {
          try {
            const parsed = JSON.parse(jsonMatch[0]);
            // Validate and provide defaults for required fields
            const validatedAnalysis: Analysis = {
              summary: parsed.summary || 'Analysis complete. See findings below.',
              strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
              findings: Array.isArray(parsed.findings) ? parsed.findings.map((f: Partial<Finding>) => ({
                bias: f.bias || 'Unspecified bias',
                passage: f.passage || '',
                explanation: f.explanation || 'No explanation provided.',
                suggestion: f.suggestion || 'Consider reviewing this section.',
              })) : [],
              overallRisk: ['low', 'medium', 'high'].includes(parsed.overallRisk) 
                ? parsed.overallRisk 
                : 'medium',
              reflection_questions: Array.isArray(parsed.reflection_questions) 
                ? parsed.reflection_questions 
                : [],
            };
            setAnalysis(validatedAnalysis);
          } catch (parseError) {
            setError('Failed to parse analysis results. Please try again.');
          }
        } else {
          setError('Unexpected response format. Please try again.');
        }
      }
    } catch (err) {
      setError('An error occurred while analyzing the text. Please check your internet connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const hasValidKey = apiKey && keyStatus !== 'invalid';

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-slate-800 text-white py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-2">Cognitive Bias Analyzer</h1>
          <p className="text-slate-300 text-lg">
            Identify potential blind spots in written analysis using the Swiss Federal Intelligence Service framework
          </p>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-4xl mx-auto flex">
          <button
            onClick={() => setActiveTab('analyze')}
            className={`px-6 py-4 font-medium transition-colors ${
              activeTab === 'analyze'
                ? 'text-slate-800 border-b-2 border-slate-800'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Analyze Text
          </button>
          <button
            onClick={() => setActiveTab('reference')}
            className={`px-6 py-4 font-medium transition-colors ${
              activeTab === 'reference'
                ? 'text-slate-800 border-b-2 border-slate-800'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Bias Reference
          </button>
          <button
            onClick={() => setActiveTab('quickref')}
            className={`px-6 py-4 font-medium transition-colors ${
              activeTab === 'quickref'
                ? 'text-slate-800 border-b-2 border-slate-800'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Quick Reference
          </button>
          <button
            onClick={() => setActiveTab('setup')}
            className={`px-6 py-4 font-medium transition-colors flex items-center gap-2 ${
              activeTab === 'setup'
                ? 'text-slate-800 border-b-2 border-slate-800'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Setup
            {!hasValidKey && (
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('about')}
            className={`px-6 py-4 font-medium transition-colors ${
              activeTab === 'about'
                ? 'text-slate-800 border-b-2 border-slate-800'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            About
          </button>
        </div>
      </div>

      <main className="max-w-4xl mx-auto py-8 px-4">
        {/* Setup Tab */}
        {activeTab === 'setup' && (
          <div className="space-y-6">
            {/* API Key Status Card */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-xl font-bold text-slate-800 mb-4">API Key Setup</h2>
              
              {hasValidKey ? (
                <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg border border-green-200 mb-6">
                  <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-green-800 font-medium">API key configured — you&apos;re ready to analyze text</span>
                </div>
              ) : (
                <div className="flex items-center gap-3 p-4 bg-amber-50 rounded-lg border border-amber-200 mb-6">
                  <svg className="w-6 h-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <span className="text-amber-800 font-medium">API key required to analyze text</span>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Your Anthropic API Key
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <input
                        type={showApiKey ? 'text' : 'password'}
                        value={apiKeyInput}
                        onChange={(e) => {
                          setApiKeyInput(e.target.value);
                          setKeyStatus('untested');
                        }}
                        placeholder="sk-ant-..."
                        className="w-full p-3 pr-10 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-slate-500 text-slate-800 font-mono text-sm"
                      />
                      <button
                        onClick={() => setShowApiKey(!showApiKey)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showApiKey ? (
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                          </svg>
                        ) : (
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        )}
                      </button>
                    </div>
                    <button
                      onClick={testApiKey}
                      disabled={!apiKeyInput.trim() || keyStatus === 'testing'}
                      className="px-4 py-2 bg-slate-800 text-white font-medium rounded-lg hover:bg-slate-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors"
                    >
                      {keyStatus === 'testing' ? 'Testing...' : 'Save & Test'}
                    </button>
                  </div>
                  
                  {keyStatus === 'valid' && (
                    <p className="mt-2 text-sm text-green-600 flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Key is valid and saved
                    </p>
                  )}
                  {keyStatus === 'invalid' && (
                    <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      Invalid API key — please check and try again
                    </p>
                  )}
                </div>

                {apiKey && (
                  <button
                    onClick={clearApiKey}
                    className="text-sm text-red-600 hover:text-red-800 underline"
                  >
                    Remove saved API key
                  </button>
                )}
              </div>
            </div>

            {/* How to Get an API Key */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-xl font-bold text-slate-800 mb-4">How to Get an API Key</h2>
              
              <ol className="space-y-4">
                <li className="flex gap-4">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold">1</span>
                  <div>
                    <p className="font-medium text-slate-800">Create an Anthropic account</p>
                    <p className="text-slate-600 text-sm mt-1">
                      Go to <a href="https://console.anthropic.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">console.anthropic.com</a> and sign up for a free account.
                    </p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold">2</span>
                  <div>
                    <p className="font-medium text-slate-800">Add billing (pay-as-you-go)</p>
                    <p className="text-slate-600 text-sm mt-1">
                      Go to Billing and add a payment method. You only pay for what you use — typically a penny or two per analysis.
                    </p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold">3</span>
                  <div>
                    <p className="font-medium text-slate-800">Navigate to API Keys</p>
                    <p className="text-slate-600 text-sm mt-1">
                      Click on &ldquo;API Keys&rdquo; in the left sidebar.
                    </p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold">4</span>
                  <div>
                    <p className="font-medium text-slate-800">Create a new key</p>
                    <p className="text-slate-600 text-sm mt-1">
                      Click &ldquo;Create Key,&rdquo; give it a name (e.g., &ldquo;Bias Analyzer&rdquo;), and copy the key. You&apos;ll only see it once!
                    </p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold">5</span>
                  <div>
                    <p className="font-medium text-slate-800">Paste it above</p>
                    <p className="text-slate-600 text-sm mt-1">
                      Paste your API key in the field above and click &ldquo;Save & Test&rdquo; to verify it works.
                    </p>
                  </div>
                </li>
              </ol>
            </div>

            {/* Security Best Practices */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <details className="group">
                <summary className="flex items-center justify-between cursor-pointer list-none">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🔒</span>
                    <h2 className="text-xl font-bold text-slate-800">Security Best Practices</h2>
                  </div>
                  <svg
                    className="w-5 h-5 text-slate-400 group-open:rotate-180 transition-transform"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </summary>
                
                <div className="mt-4 pt-4 border-t border-slate-200 space-y-4">
                  <p className="text-slate-600 text-sm">
                    To maximize security when using your Anthropic API key with this tool, follow these recommended practices:
                  </p>
                  
                  <div className="space-y-3">
                    <div className="flex gap-3">
                      <svg className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <div>
                        <p className="font-medium text-slate-800">Create a dedicated key</p>
                        <p className="text-slate-600 text-sm">Generate a new API key specifically for this tool (name it &ldquo;Bias Analyzer&rdquo; or similar) rather than reusing your primary key. This makes it easier to track usage and rotate if needed.</p>
                      </div>
                    </div>
                    
                    <div className="flex gap-3">
                      <svg className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <div>
                        <p className="font-medium text-slate-800">Set a monthly spend limit</p>
                        <p className="text-slate-600 text-sm">
                          In your <a href="https://console.anthropic.com/settings/limits" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Anthropic Console settings</a>, configure a monthly spend cap ($10-20 is reasonable for occasional use). This limits your exposure if the key is ever compromised.
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex gap-3">
                      <svg className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <div>
                        <p className="font-medium text-slate-800">Monitor usage monthly</p>
                        <p className="text-slate-600 text-sm">Check your Anthropic dashboard regularly for unexpected API calls or unusual usage patterns. Early detection helps prevent issues.</p>
                      </div>
                    </div>
                    
                    <div className="flex gap-3">
                      <svg className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <div>
                        <p className="font-medium text-slate-800">Rotate your key periodically</p>
                        <p className="text-slate-600 text-sm">Every 3-6 months, create a new API key and delete the old one. This is a good security hygiene practice for any credential.</p>
                      </div>
                    </div>
                    
                    <div className="flex gap-3">
                      <svg className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <div>
                        <p className="font-medium text-slate-800">Use on trusted devices only</p>
                        <p className="text-slate-600 text-sm">Avoid entering your API key on public or shared computers. Use this tool on your personal devices where you have control over security.</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-4 p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <p className="text-slate-600 text-sm">
                      <strong>How it works:</strong> Your API key is stored only in your browser's local storage and is sent directly from your browser to Anthropic's servers. No intermediary service (including this app's hosting) ever sees your key or your text. This "Bring Your Own Key" (BYOK) approach gives you maximum control and security.
                    </p>
                  </div>
                  
                  <div className="mt-4 text-sm text-slate-500">
                    <p>
                      If you ever suspect your key has been compromised, you can immediately delete it in your <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Anthropic Console</a> and create a new one.
                    </p>
                  </div>
                </div>
              </details>
            </div>

            {/* Pricing & Privacy */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 className="text-lg font-bold text-slate-800 mb-3">💰 Pricing</h3>
                <p className="text-slate-600 text-sm mb-3">
                  You pay Anthropic directly based on usage. This tool doesn&apos;t charge anything.
                </p>
                <p className="text-slate-600 text-sm">
                  <strong>Typical cost:</strong> ~$0.01–0.02 per analysis<br />
                  10 analyses ≈ $0.15<br />
                  100 analyses ≈ $1.50
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 className="text-lg font-bold text-slate-800 mb-3">🔒 Privacy</h3>
                <p className="text-slate-600 text-sm mb-3">
                  Your API key is stored <strong>only in your browser</strong> (localStorage). It is never sent to our servers.
                </p>
                <p className="text-slate-600 text-sm">
                  Text you analyze is sent directly from your browser to Anthropic&apos;s API. We never see it.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Analyze Tab */}
        {activeTab === 'analyze' && (
          <div className="space-y-6">
            {/* No API Key Warning */}
            {!hasValidKey && (
              <div 
                onClick={() => setActiveTab('setup')}
                className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-amber-800 cursor-pointer hover:bg-amber-100 transition-colors"
              >
                <p className="font-medium">⚠️ API key required</p>
                <p className="text-sm mt-1">Click here to set up your API key before analyzing text.</p>
              </div>
            )}

            {/* Input Section */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <label className="block text-sm font-semibold text-slate-700 mb-3">
                Paste your text for analysis
              </label>
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Paste an essay, memo, analysis, opinion piece, or any written work you'd like to examine for potential cognitive biases..."
                className="w-full h-48 p-4 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-slate-500 resize-none text-slate-800"
              />

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  onClick={analyzeText}
                  disabled={loading || !inputText.trim() || !hasValidKey}
                  className="px-6 py-3 bg-slate-800 text-white font-medium rounded-lg hover:bg-slate-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                          fill="none"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                      </svg>
                      Analyzing...
                    </span>
                  ) : (
                    'Analyze for Biases'
                  )}
                </button>

                <span className="text-slate-400 text-sm">or try a sample:</span>

                <button
                  onClick={() => setInputText(SAMPLE_TEXTS.strategic)}
                  className="text-sm text-slate-600 hover:text-slate-800 underline"
                >
                  Strategic Memo
                </button>
                <button
                  onClick={() => setInputText(SAMPLE_TEXTS.opinion)}
                  className="text-sm text-slate-600 hover:text-slate-800 underline"
                >
                  Opinion Piece
                </button>
              </div>
            </div>

            {/* Error Display */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700">
                {error}
              </div>
            )}

            {/* Results Section */}
            {analysis && (
              <div className="space-y-6">
                {/* Summary Card */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <h2 className="text-xl font-bold text-slate-800">Analysis Summary</h2>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium border ${getRiskColor(
                        analysis.overallRisk
                      )}`}
                    >
                      {analysis.overallRisk 
                        ? analysis.overallRisk.charAt(0).toUpperCase() + analysis.overallRisk.slice(1)
                        : 'Unknown'}{' '}
                      Risk
                    </span>
                  </div>
                  <p className="text-slate-600">{analysis.summary}</p>

                  {analysis.strengths && analysis.strengths.length > 0 && (
                    <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-100">
                      <h3 className="font-semibold text-green-800 mb-2">
                        Epistemic Strengths Observed
                      </h3>
                      <ul className="list-disc list-inside text-green-700 space-y-1">
                        {analysis.strengths.map((strength, i) => (
                          <li key={i}>{strength}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Findings */}
                {analysis.findings && analysis.findings.length > 0 && (
                  <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <h2 className="text-xl font-bold text-slate-800 mb-4">
                      Potential Biases Identified ({analysis.findings.length})
                    </h2>
                    <div className="space-y-4">
                      {analysis.findings.map((finding, index) => (
                        <div
                          key={index}
                          className="border border-slate-200 rounded-lg p-4 hover:border-slate-300 transition-colors"
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <span className="px-2 py-1 bg-slate-800 text-white text-xs font-medium rounded">
                              {finding.bias}
                            </span>
                          </div>

                          {finding.passage && (
                            <div className="mb-3 pl-4 border-l-2 border-slate-300">
                              <p className="text-slate-600 italic">&ldquo;{finding.passage}&rdquo;</p>
                            </div>
                          )}

                          <p className="text-slate-700 mb-3">{finding.explanation}</p>

                          <div className="bg-slate-50 rounded-lg p-3">
                            <p className="text-sm text-slate-600">
                              <span className="font-semibold">Consider:</span> {finding.suggestion}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Reflection Questions */}
                {analysis.reflection_questions && analysis.reflection_questions.length > 0 && (
                  <div className="bg-slate-800 text-white rounded-xl p-6">
                    <h2 className="text-xl font-bold mb-4">Questions for Reflection</h2>
                    <ul className="space-y-3">
                      {analysis.reflection_questions.map((question, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center text-sm">
                            {i + 1}
                          </span>
                          <span className="text-slate-200">{question}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Reference Tab */}
        {activeTab === 'reference' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-2xl font-bold text-slate-800 mb-2">The 18 Cognitive Biases</h2>
            <p className="text-slate-600 mb-6">
              Based on the Swiss Federal Intelligence Service&apos;s Cognitive Biases Handbook (2024)
            </p>
            <div className="space-y-4">
              {BIASES.map((bias) => (
                <details key={bias.id} className="group border border-slate-200 rounded-lg">
                  <summary className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center text-sm font-medium">
                        {bias.id}
                      </span>
                      <span className="font-semibold text-slate-800">{bias.name}</span>
                    </div>
                    <svg
                      className="w-5 h-5 text-slate-400 group-open:rotate-180 transition-transform"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </summary>
                  <div className="px-4 pb-4 pt-2 border-t border-slate-100">
                    <p className="text-slate-600 mb-3">{bias.description}</p>
                    <div className="bg-slate-50 rounded-lg p-3">
                      <p className="text-sm text-slate-700">
                        <span className="font-semibold">Countermeasure:</span> {bias.countermeasure}
                      </p>
                    </div>
                  </div>
                </details>
              ))}
            </div>
          </div>
        )}

        {/* Quick Reference Tab */}
        {activeTab === 'quickref' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 print:shadow-none print:border-none">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-slate-800">Cognitive Bias Quick Reference</h2>
                  <p className="text-slate-600 mt-1">Quick reference for the 18 FIS-catalogued biases</p>
                </div>
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-slate-800 text-white font-medium rounded-lg hover:bg-slate-700 transition-colors print:hidden flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                  </svg>
                  Print
                </button>
              </div>

              {/* Grid of biases */}
              <div className="grid md:grid-cols-2 gap-4">
                {BIASES.map((bias) => (
                  <div key={bias.id} className="border border-slate-200 rounded-lg p-4 print:break-inside-avoid">
                    <div className="flex items-start gap-3">
                      <span className="flex-shrink-0 w-7 h-7 rounded-full bg-slate-800 text-white flex items-center justify-center text-sm font-bold">
                        {bias.id}
                      </span>
                      <div>
                        <h3 className="font-bold text-slate-800">{bias.name}</h3>
                        <p className="text-slate-600 text-sm mt-1">{bias.description}</p>
                        <p className="text-slate-500 text-xs mt-2 italic">
                          {bias.countermeasure.includes('Ask:') 
                            ? `Ask: ${bias.countermeasure.split('Ask:')[1]?.trim()}`
                            : `Tip: ${bias.countermeasure.split('.')[0]}.`}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer for print */}
              <div className="mt-8 pt-6 border-t border-slate-200 text-sm text-slate-500">
                <p className="font-medium text-slate-700 mb-2">Source & Attribution</p>
                <p>Framework: Swiss Federal Intelligence Service, &ldquo;Cognitive Biases Handbook&rdquo; (May 2024)</p>
                <p>Theoretical Foundation: Kahneman, D. (2011). <em>Thinking, Fast and Slow</em>. Farrar, Straus and Giroux.</p>
                <p className="mt-2">This quick reference is for educational purposes only.</p>
              </div>
            </div>
          </div>
        )}

        {/* About Tab */}
        {activeTab === 'about' && (
          <div className="space-y-6">
            {/* Start With Why */}
            <div className="bg-slate-800 text-white rounded-xl p-6">
              <h2 className="text-2xl font-bold mb-6">Why This Tool Exists</h2>
              
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-slate-300 uppercase tracking-wide mb-2">Why</h3>
                  <p className="text-slate-200">
                    We all have blind spots in our thinking—and we&apos;re often the last to see them. In a world of increasing complexity, information overload, and high-stakes decisions, the ability to think clearly is more valuable than ever. Intelligence professionals have understood this for decades: the greatest threat to good analysis isn&apos;t bad data—it&apos;s the biases we bring to interpreting it. This tool exists because everyone deserves access to the same rigorous self-examination techniques used by professionals whose job is to see reality clearly.
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-slate-300 uppercase tracking-wide mb-2">How</h3>
                  <p className="text-slate-200">
                    By combining a field-tested framework from the Swiss Federal Intelligence Service—grounded in Daniel Kahneman&apos;s Nobel Prize-winning research on human judgment—with AI-powered pattern recognition, we make cognitive bias detection practical and accessible. Rather than requiring years of training in structured analytic techniques, you can now examine your own reasoning in minutes and receive specific, actionable countermeasures drawn from intelligence tradecraft.
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-slate-300 uppercase tracking-wide mb-2">What</h3>
                  <p className="text-slate-200">
                    A free, privacy-respecting tool that analyzes your written work—strategic memos, proposals, analyses, opinion pieces—for patterns associated with 18 documented cognitive biases. You receive a structured report identifying potential blind spots, the specific passages that triggered them, and concrete questions and techniques to strengthen your thinking before you finalize your work.
                  </p>
                </div>
              </div>
            </div>

            {/* Disclaimer - Prominent */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
              <h2 className="text-xl font-bold text-amber-900 mb-3">⚠️ Important Disclaimer</h2>
              <div className="text-amber-800 space-y-3">
                <p>
                  This tool is provided <strong>for educational and informational purposes only</strong>. It is not intended to be, and should not be used as, a substitute for professional judgment, critical analysis, or expert consultation.
                </p>
                <p>
                  The analysis provided identifies <strong>potential</strong> cognitive biases based on textual patterns. It does not provide definitive assessments, and the presence of a flagged pattern does not necessarily indicate flawed reasoning. Context, intent, and domain expertise all matter.
                </p>
                <p>
                  <strong>No warranty is made</strong> regarding the accuracy, completeness, or reliability of the analysis. Users are solely responsible for how they interpret and act upon the results. The creator of this tool assumes no liability for decisions made based on its output.
                </p>
                <p>
                  By using this tool, you acknowledge that you understand these limitations and agree to use it responsibly.
                </p>
              </div>
            </div>

            {/* About Section */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-2xl font-bold text-slate-800 mb-4">About This Tool</h2>
              <p className="text-slate-600 mb-4">
                The Cognitive Bias Analyzer uses artificial intelligence to identify potential blind spots in written analysis. It is based on the framework developed by the Swiss Federal Intelligence Service (Nachrichtendienst des Bundes, NDB) for improving analytical rigor in intelligence work.
              </p>
              <p className="text-slate-600">
                In May 2024, the NDB published a handbook cataloguing 18 cognitive biases that commonly affect intelligence analysis and strategic decision-making. This tool applies that framework—combined with insights from behavioral economics and decision science—to help writers, analysts, and decision-makers identify potential weaknesses in their reasoning.
              </p>
            </div>

            {/* How It Works */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-3">How It Works</h3>
              <ol className="list-decimal list-inside text-slate-600 space-y-2">
                <li>Add your Anthropic API key in the Setup tab (one-time setup)</li>
                <li>Paste any written analysis, memo, essay, proposal, or opinion piece</li>
                <li>The AI examines the text for linguistic and logical patterns associated with cognitive biases</li>
                <li>You receive a structured report with specific passages, explanations, and countermeasures</li>
                <li>Use the reflection questions to strengthen your analysis before finalizing</li>
              </ol>
            </div>

            {/* Complete Attribution */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-4">Sources & Attribution</h3>
              
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-slate-700">Primary Framework</h4>
                  <p className="text-slate-600 mt-1">
                    Swiss Federal Intelligence Service (Nachrichtendienst des Bundes). (2024, May). <em>Cognitive Biases Handbook</em> [Handbuch kognitive Verzerrungen]. Swiss Federal Department of Defence, Civil Protection and Sport (VBS).
                  </p>
                  <p className="text-sm text-slate-500 mt-1">
                    Available at: <a href="https://www.vbs.admin.ch/dam/en/sd-web/K489QrrPSDvt/Handbuch_kognitive%20Verzerrung_(d)_20240112.pdf" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline break-all">vbs.admin.ch</a>
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold text-slate-700">Theoretical Foundation</h4>
                  <p className="text-slate-600 mt-1">
                    Kahneman, D. (2011). <em>Thinking, Fast and Slow</em>. Farrar, Straus and Giroux.
                  </p>
                  <p className="text-slate-500 text-sm mt-1">
                    The dual-process theory (System 1/System 2) that underpins the FIS framework.
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold text-slate-700">Additional References (as cited in FIS Handbook)</h4>
                  <ul className="text-slate-600 text-sm mt-1 space-y-1">
                    <li>Tversky, A., & Kahneman, D. (1974). Judgment under uncertainty: Heuristics and biases. <em>Science</em>, 185(4157), 1124-1131.</li>
                    <li>Tetlock, P. E. (2005). <em>Expert Political Judgment: How Good Is It? How Can We Know?</em> Princeton University Press.</li>
                    <li>Tetlock, P. E., & Gardner, D. (2015). <em>Superforecasting: The Art and Science of Prediction</em>. Crown.</li>
                    <li>Duke, A. (2018). <em>Thinking in Bets: Making Smarter Decisions When You Don&apos;t Have All the Facts</em>. Portfolio.</li>
                    <li>Dweck, C. S. (2006). <em>Mindset: The New Psychology of Success</em>. Random House.</li>
                    <li>Galef, J. (2021). <em>The Scout Mindset: Why Some People See Things Clearly and Others Don&apos;t</em>. Portfolio.</li>
                    <li>Janis, I. L. (1982). <em>Groupthink: Psychological Studies of Policy Decisions and Fiascoes</em>. Houghton Mifflin.</li>
                    <li>Stanovich, K. E. (2009). <em>What Intelligence Tests Miss: The Psychology of Rational Thought</em>. Yale University Press.</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold text-slate-700">Analysis Engine</h4>
                  <p className="text-slate-600 mt-1">
                    Anthropic. (2024). Claude AI. <a href="https://www.anthropic.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">anthropic.com</a>
                  </p>
                  <p className="text-slate-500 text-sm mt-1">
                    This tool uses the Claude API for natural language analysis. Users provide their own API keys.
                  </p>
                </div>
              </div>
            </div>

            {/* Privacy & Data */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-3">Privacy & Data Handling</h3>
              <ul className="text-slate-600 space-y-2">
                <li><strong>Your API key</strong> is stored only in your browser&apos;s localStorage. It is never transmitted to or stored on our servers.</li>
                <li><strong>Text you analyze</strong> is sent directly from your browser to Anthropic&apos;s API. We never see, store, or log your content.</li>
                <li><strong>No tracking or analytics</strong> are used on this site beyond what Vercel provides by default for hosting.</li>
                <li><strong>You can delete your API key</strong> at any time from the Setup tab, or by clearing your browser&apos;s localStorage.</li>
              </ul>
            </div>

            {/* License */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-3">License & Usage</h3>
              <p className="text-slate-600">
                This tool is provided free of charge for personal and educational use. The underlying framework and concepts belong to their respective authors and institutions as cited above. The software implementation is released under the MIT License.
              </p>
            </div>

            {/* Author */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-3">About the Creator</h3>
              <p className="text-slate-600 mb-3">
                Created by Robert Merlo, EdTech veteran with 20+ years of experience selling learning and development solutions to enterprise organizations around the globe.
              </p>
              <a 
                href="https://www.linkedin.com/in/robertmerlo/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                Connect on LinkedIn →
              </a>
            </div>

            {/* Contribute & Improve */}
            <div className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-xl border border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-3">🛠️ Contribute & Improve</h3>
              <p className="text-slate-600 mb-4">
                This tool was built in the spirit of open learning and continuous improvement. If you find a bug, have an idea for a new feature, or want to adapt this tool for your own purposes, you&apos;re encouraged to do so.
              </p>
              <ul className="text-slate-600 space-y-2 mb-4">
                <li><strong>Found a bug?</strong> I&apos;d genuinely appreciate hearing about it so I can fix it for everyone.</li>
                <li><strong>Want to modify or extend it?</strong> Feel free to fork the code and make it your own. No permission needed.</li>
                <li><strong>Built something better?</strong> I&apos;d love to see what you create. Share it with me.</li>
              </ul>
              <p className="text-slate-600 mb-4">
                The best tools evolve through use. If this helps you think more clearly—or if you see a way to help others do the same—that&apos;s the whole point.
              </p>
              <a 
                href="https://www.linkedin.com/in/robertmerlo/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium"
              >
                <span>Send feedback or ideas via LinkedIn</span>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </a>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-800 text-slate-400 py-6 px-4 mt-12">
        <div className="max-w-4xl mx-auto text-center text-sm">
          <p className="mb-2">
            Based on the Swiss Federal Intelligence Service&apos;s Cognitive Biases Handbook (2024).
          </p>
          <p>
            This tool is for educational purposes and does not provide definitive assessments.
            Your API key and text are never stored on our servers.
          </p>
        </div>
      </footer>
    </div>
  );
}

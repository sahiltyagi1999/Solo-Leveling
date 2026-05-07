import { useState, useRef, useEffect, useContext } from 'react';
import { useAuth } from '../context/AuthContext';
import { getLevelTitle } from '../utils/xp.utils';
import { ThemeContext } from '../context/ThemeContext';

// ─── Provider config ──────────────────────────────────────────────
const PROVIDERS = [
  {
    id: 'gemini',
    name: 'Gemini',
    company: 'Google',
    model: 'gemini-2.0-flash',
    description: "Google's multimodal AI — fast & free tier",
    keyLabel: 'Google AI Studio API key',
    keyPlaceholder: 'AIza...',
    keyLink: 'https://aistudio.google.com/app/apikey',
    color: '#4285F4',
    bg: 'rgba(66,133,244,0.08)',
    border: 'rgba(66,133,244,0.25)',
    logo: (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" fill="#4285F4"/>
        <path d="M12 7v5l3 3" stroke="white" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    id: 'claude',
    name: 'Claude',
    company: 'Anthropic',
    model: 'claude-haiku-4-5-20251001',
    description: "Anthropic's Claude — thoughtful responses",
    keyLabel: 'Anthropic API key',
    keyPlaceholder: 'sk-ant-...',
    keyLink: 'https://console.anthropic.com/',
    color: '#c9a96e',
    bg: 'rgba(201,169,110,0.08)',
    border: 'rgba(201,169,110,0.25)',
    logo: (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
        <circle cx="12" cy="12" r="10" fill="#c9a96e" opacity="0.9"/>
        <text x="12" y="16" textAnchor="middle" fontSize="10" fill="white" fontWeight="bold">A</text>
      </svg>
    ),
  },
  {
    id: 'openai',
    name: 'ChatGPT',
    company: 'OpenAI',
    model: 'gpt-4o-mini',
    description: "OpenAI's GPT — broad knowledge & reasoning",
    keyLabel: 'OpenAI API key',
    keyPlaceholder: 'sk-...',
    keyLink: 'https://platform.openai.com/api-keys',
    color: '#10a37f',
    bg: 'rgba(16,163,127,0.08)',
    border: 'rgba(16,163,127,0.25)',
    logo: (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
        <circle cx="12" cy="12" r="10" fill="#10a37f" opacity="0.9"/>
        <path d="M8 12h8M12 8v8" stroke="white" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
  },
];

// ─── Novice FAQ ───────────────────────────────────────────────────
const NOVICE_FAQ = [
  {
    q: 'How many days a week should a beginner workout?',
    a: '3 days/week is ideal for beginners — e.g., Mon/Wed/Fri. This gives you 48 hrs of rest between sessions for muscle recovery. As your fitness improves after 4–6 weeks, you can progress to 4 days.',
  },
  {
    q: 'Should I do cardio or weights first?',
    a: 'Do weights first if your goal is strength or muscle. Do cardio first if your goal is endurance or fat loss. For general fitness, weights first is usually recommended so you have max energy for lifting.',
  },
  {
    q: 'How much protein do I need daily?',
    a: 'Aim for 1.6–2.2g of protein per kg of bodyweight. For a 70kg person that\'s ~112–154g/day. Sources: chicken, eggs, Greek yogurt, legumes, paneer. Spread it across 3–4 meals for best absorption.',
  },
  {
    q: 'What should I eat before a workout?',
    a: 'Eat 1–2 hours before: a mix of carbs + protein. Good options: banana + peanut butter, oats + milk, rice + chicken. Avoid heavy or high-fat meals right before — they slow digestion and reduce energy.',
  },
  {
    q: 'How long should a workout session be?',
    a: '45–60 minutes is optimal for beginners. Beyond 60 minutes, cortisol (stress hormone) rises, which can hinder muscle growth. Quality beats quantity — focus on form and effort, not duration.',
  },
  {
    q: 'Is soreness after workout normal? When is it too much?',
    a: 'Delayed Onset Muscle Soreness (DOMS) peaking 24–48h after is normal and means muscles are adapting. It\'s too much if: pain is sharp/sudden, swelling occurs, or you can\'t move the joint normally. In that case, rest and consult a doctor.',
  },
  {
    q: 'Should I work out on an empty stomach?',
    a: 'Fasted cardio (light/moderate) is fine and can aid fat burning. But for weight training, eating beforehand gives you energy for better performance. Listen to your body — some people feel nauseous with food, others feel weak without it.',
  },
  {
    q: 'How important is sleep for fitness progress?',
    a: 'Sleep is when your muscles actually repair and grow — it\'s the most underrated part of fitness. Aim for 7–9 hours. Poor sleep raises cortisol, lowers testosterone, reduces motivation, and slows recovery. No training can outdo bad sleep.',
  },
  {
    q: 'What is progressive overload and why does it matter?',
    a: 'Progressive overload means gradually increasing the challenge: more weight, more reps, or less rest over time. Without it, your body adapts and stops improving. Even adding 1–2 kg or 1 extra rep per week compounds massively over months.',
  },
  {
    q: 'How do I avoid injury as a beginner?',
    a: 'Focus on form before adding weight. Always warm up (5–10 min light cardio + dynamic stretches). Don\'t skip rest days. Increase intensity by max 10% per week. If something hurts (not just soreness), stop and rest. Ego lifting is the #1 cause of beginner injuries.',
  },
];

const QUICK_QUESTIONS = [
  'What should I eat before a workout?',
  'How do I improve my squat form?',
  'Best foods for muscle recovery?',
  'How much protein do I need daily?',
  'Tips for improving sleep quality?',
  'How to break a weight loss plateau?',
];

// ─── API callers ──────────────────────────────────────────────────

async function callGemini(apiKey, model, messages, systemPrompt) {
  const contents = messages.map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { temperature: 0.7, maxOutputTokens: 1024 },
      }),
    }
  );
  if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e?.error?.message || `Gemini error ${res.status}`); }
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response';
}

async function callClaude(apiKey, model, messages, systemPrompt) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model, max_tokens: 1024, system: systemPrompt,
      messages: messages.map(m => ({ role: m.role, content: m.content })),
    }),
  });
  if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e?.error?.message || `Claude error ${res.status}`); }
  const data = await res.json();
  return data.content?.[0]?.text || 'No response';
}

async function callOpenAI(apiKey, model, messages, systemPrompt) {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: systemPrompt }, ...messages.map(m => ({ role: m.role, content: m.content }))],
      max_tokens: 1024, temperature: 0.7,
    }),
  });
  if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e?.error?.message || `OpenAI error ${res.status}`); }
  const data = await res.json();
  return data.choices?.[0]?.message?.content || 'No response';
}

// ─── Main page ────────────────────────────────────────────────────

export default function AIAssistance() {
  const { user } = useAuth();
  const { isDark } = useContext(ThemeContext);
  const levelTitle = user ? getLevelTitle(user.level || 1) : '';

  const [step, setStep] = useState('choose'); // 'choose' | 'key' | 'chat'
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [apiKey, setApiKey] = useState('');
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [keyError, setKeyError] = useState('');
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);
  const bottomRef = useRef(null);

  const systemPrompt = `You are a professional fitness and health AI assistant integrated into Solo Leveling, an RPG-style fitness app.

The user's profile:
- Name: ${user?.name || 'Hunter'}
- Level: ${user?.level || 1} (${levelTitle})
- Total XP: ${user?.xp || 0}
- Current streak: ${user?.currentStreak || 0} days
- Goal: ${user?.goal || 'fitness improvement'}
- Gender: ${user?.gender || 'not specified'}

Your role: Give concise, practical, evidence-based advice on workout, diet, recovery, and health. Keep responses focused and actionable. Use the user's fitness level to calibrate advice. Format with short paragraphs or bullet points. Never give medical diagnoses. Always recommend consulting a doctor for medical concerns.`;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleProviderSelect = (provider) => {
    setSelectedProvider(provider);
    const saved = sessionStorage.getItem(`sl_ai_key_${provider.id}`);
    if (saved) {
      setApiKey(saved);
      setMessages([{
        role: 'assistant',
        content: `Hey ${user?.name?.split(' ')[0] || 'Hunter'}! I'm powered by ${provider.name}. Ask me anything about your workout, diet, or health — I'm here to help you level up.`,
      }]);
      setStep('chat');
    } else {
      setApiKeyInput('');
      setKeyError('');
      setStep('key');
    }
  };

  const handleKeySubmit = async (e) => {
    e.preventDefault();
    const key = apiKeyInput.trim();
    if (!key) { setKeyError('Please enter your API key.'); return; }
    setKeyError('');
    setLoading(true);
    try {
      if (selectedProvider.id === 'gemini') await callGemini(key, selectedProvider.model, [{ role: 'user', content: 'Hi' }], 'You are helpful.');
      else if (selectedProvider.id === 'claude') await callClaude(key, selectedProvider.model, [{ role: 'user', content: 'Hi' }], 'You are helpful.');
      else await callOpenAI(key, selectedProvider.model, [{ role: 'user', content: 'Hi' }], 'You are helpful.');
      sessionStorage.setItem(`sl_ai_key_${selectedProvider.id}`, key);
      setApiKey(key);
      setMessages([{
        role: 'assistant',
        content: `Hey ${user?.name?.split(' ')[0] || 'Hunter'}! I'm powered by ${selectedProvider.name}. Ask me anything about your workout, diet, or health — I'm here to help you level up.`,
      }]);
      setStep('chat');
    } catch (err) {
      setKeyError(`Invalid key or API error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (text) => {
    const content = (text || input).trim();
    if (!content || loading) return;
    setInput('');
    const newMessages = [...messages, { role: 'user', content }];
    setMessages(newMessages);
    setLoading(true);
    try {
      let reply;
      if (selectedProvider.id === 'gemini') reply = await callGemini(apiKey, selectedProvider.model, newMessages, systemPrompt);
      else if (selectedProvider.id === 'claude') reply = await callClaude(apiKey, selectedProvider.model, newMessages, systemPrompt);
      else reply = await callOpenAI(apiKey, selectedProvider.model, newMessages, systemPrompt);
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    if (selectedProvider) sessionStorage.removeItem(`sl_ai_key_${selectedProvider.id}`);
    setStep('choose');
    setSelectedProvider(null);
    setApiKey('');
    setMessages([]);
    setInput('');
  };

  // theme helpers
  const cardBg     = isDark ? '#12121a' : '#ffffff';
  const cardBorder = isDark ? '#1e1e2e' : '#e2e8f0';
  const insetBg    = isDark ? '#1a1a27' : '#f5f5fa';
  const titleClr   = isDark ? '#ffffff' : '#111827';
  const mutedClr   = isDark ? '#9ca3af' : '#6b7280';
  const dimClr     = isDark ? '#6b7280' : '#9ca3af';

  return (
    <div className="space-y-6 pb-8">
      {/* Page header */}
      <div>
        <h1 className="text-xl font-bold" style={{ color: titleClr }}>Ask Questions</h1>
        <p className="text-sm mt-0.5" style={{ color: dimClr }}>Personalised workout, diet, and health help — powered by AI</p>
      </div>

      {/* ── Step 1: Choose provider ─────────────────────────── */}
      {step === 'choose' && (
        <>
          {/* AI helper prompt */}
          <div className="rounded-xl px-4 py-3 flex items-center gap-3" style={{ background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.2)' }}>
            <span className="text-xl">🤖</span>
            <p className="text-sm" style={{ color: mutedClr }}>
              Have any questions? Ask your favourite AI — each is personalised with your fitness level, streak, and goals for workout-focused help.
            </p>
          </div>

          {/* 3 providers in a row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {PROVIDERS.map(provider => (
              <button
                key={provider.id}
                onClick={() => handleProviderSelect(provider)}
                className="text-left rounded-xl p-4 transition-all hover:scale-[1.02] active:scale-100 flex flex-col gap-3"
                style={{ background: cardBg, border: `1px solid ${provider.border}` }}
              >
                <div className="flex items-center justify-between">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: provider.bg }}
                  >
                    {provider.logo}
                  </div>
                  <svg className="w-4 h-4" style={{ color: dimClr }} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="font-semibold text-sm" style={{ color: titleClr }}>{provider.name}</p>
                    <span className="text-xs" style={{ color: dimClr }}>{provider.company}</span>
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: mutedClr }}>{provider.description}</p>
                  <p className="text-xs mt-1.5 font-medium" style={{ color: provider.color }}>
                    {provider.model}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {/* Novice FAQ */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-lg">💡</span>
              <h2 className="font-semibold text-sm" style={{ color: titleClr }}>Top 10 Questions Every Beginner Has</h2>
            </div>
            <div className="space-y-2">
              {NOVICE_FAQ.map((item, i) => (
                <div
                  key={i}
                  className="rounded-xl overflow-hidden"
                  style={{ border: `1px solid ${cardBorder}` }}
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex items-center justify-between px-4 py-3 text-left transition-colors"
                    style={{ background: openFaq === i ? insetBg : cardBg }}
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <span
                        className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                        style={{ background: 'rgba(124,58,237,0.15)', color: '#7c3aed' }}
                      >
                        {i + 1}
                      </span>
                      <span className="text-sm font-medium truncate" style={{ color: titleClr }}>{item.q}</span>
                    </div>
                    <svg
                      className="w-4 h-4 flex-shrink-0 ml-2 transition-transform"
                      style={{ color: dimClr, transform: openFaq === i ? 'rotate(180deg)' : 'rotate(0deg)' }}
                      fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  {openFaq === i && (
                    <div
                      className="px-4 pb-4 pt-1 text-sm leading-relaxed"
                      style={{ background: insetBg, color: mutedClr, borderTop: `1px solid ${cardBorder}` }}
                    >
                      <div className="pl-9">{item.a}</div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* ── Step 2: Enter API key ───────────────────────────── */}
      {step === 'key' && selectedProvider && (
        <div className="space-y-4">
          <button
            onClick={() => setStep('choose')}
            className="flex items-center gap-1.5 text-sm transition-colors"
            style={{ color: mutedClr }}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>

          <div className="rounded-xl p-5" style={{ background: cardBg, border: `1px solid ${selectedProvider.border}` }}>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: selectedProvider.bg }}>
                {selectedProvider.logo}
              </div>
              <div>
                <p className="font-semibold" style={{ color: titleClr }}>{selectedProvider.name}</p>
                <p className="text-xs" style={{ color: dimClr }}>{selectedProvider.company}</p>
              </div>
            </div>

            <form onSubmit={handleKeySubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: mutedClr }}>
                  {selectedProvider.keyLabel}
                </label>
                <input
                  type="password"
                  value={apiKeyInput}
                  onChange={e => setApiKeyInput(e.target.value)}
                  placeholder={selectedProvider.keyPlaceholder}
                  className="input-field font-mono text-sm"
                  autoFocus
                />
                {keyError && <p className="text-xs text-red-400 mt-1.5">{keyError}</p>}
              </div>

              <p className="text-xs" style={{ color: dimClr }}>
                Your key is stored only in your browser session and never sent to our servers — it goes directly to {selectedProvider.company}'s API.{' '}
                <a href={selectedProvider.keyLink} target="_blank" rel="noreferrer" className="underline" style={{ color: selectedProvider.color }}>
                  Get a key →
                </a>
              </p>

              <button
                type="submit"
                disabled={loading || !apiKeyInput.trim()}
                className="w-full py-2.5 rounded-lg font-semibold text-sm text-white transition-all disabled:opacity-40"
                style={{ background: selectedProvider.color }}
              >
                {loading ? 'Verifying...' : `Connect to ${selectedProvider.name}`}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── Step 3: Chat ────────────────────────────────────── */}
      {step === 'chat' && selectedProvider && (
        <div className="flex flex-col" style={{ height: 'calc(100vh - 200px)', minHeight: 480 }}>
          {/* Chat header */}
          <div
            className="flex items-center justify-between px-4 py-3 rounded-xl mb-3"
            style={{ background: cardBg, border: `1px solid ${cardBorder}` }}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: selectedProvider.bg }}>
                {selectedProvider.logo}
              </div>
              <div>
                <p className="text-sm font-semibold" style={{ color: titleClr }}>{selectedProvider.name}</p>
                <p className="text-xs" style={{ color: selectedProvider.color }}>{selectedProvider.model}</p>
              </div>
            </div>
            <button onClick={handleReset} className="text-xs transition-colors" style={{ color: dimClr }}>
              Switch AI
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto space-y-4 mb-3 pr-1">
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2 px-1">
                {QUICK_QUESTIONS.map(q => (
                  <button
                    key={q}
                    onClick={() => sendMessage(q)}
                    className="text-xs rounded-lg px-3 py-1.5 transition-colors text-left"
                    style={{ background: insetBg, border: `1px solid ${cardBorder}`, color: mutedClr }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {messages.map((msg, i) => (
              <MessageBubble key={i} msg={msg} provider={selectedProvider} isDark={isDark} />
            ))}

            {loading && (
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: selectedProvider.bg }}>
                  {selectedProvider.logo}
                </div>
                <div className="rounded-2xl rounded-tl-sm px-4 py-3" style={{ background: insetBg, border: `1px solid ${cardBorder}` }}>
                  <TypingDots />
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="flex gap-2 items-end">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              placeholder="Ask about workouts, diet, recovery..."
              rows={1}
              style={{ resize: 'none', background: cardBg, border: `1px solid ${cardBorder}`, color: titleClr }}
              className="flex-1 rounded-xl px-4 py-3 text-sm placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
            />
            <button
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all disabled:opacity-30"
              style={{ background: selectedProvider.color }}
            >
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function MessageBubble({ msg, provider, isDark }) {
  const isUser = msg.role === 'user';
  const aiBg     = isDark ? '#1a1a27' : '#f5f5fa';
  const aiBorder = isDark ? '#1e1e2e' : '#e2e8f0';
  const aiText   = isDark ? '#e5e7eb' : '#1f2937';
  return (
    <div className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      {!isUser && (
        <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: provider.bg }}>
          {provider.logo}
        </div>
      )}
      <div
        className="max-w-[80%] px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap rounded-2xl"
        style={isUser
          ? { background: '#7c3aed', color: '#ffffff', borderRadius: '1rem 1rem 0.25rem 1rem' }
          : { background: aiBg, border: `1px solid ${aiBorder}`, color: aiText, borderRadius: '1rem 1rem 1rem 0.25rem' }
        }
      >
        {msg.content}
      </div>
    </div>
  );
}

function TypingDots() {
  return (
    <div className="flex gap-1 items-center h-4">
      {[0, 1, 2].map(i => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-gray-500"
          style={{ animation: `typingDot 1.2s ${i * 0.2}s ease-in-out infinite` }}
        />
      ))}
      <style>{`
        @keyframes typingDot {
          0%, 100% { opacity: 0.3; transform: translateY(0); }
          50% { opacity: 1; transform: translateY(-3px); }
        }
      `}</style>
    </div>
  );
}

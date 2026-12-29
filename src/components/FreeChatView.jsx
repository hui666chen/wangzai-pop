import React, { useState, useRef } from 'react';
import {
  Send,
  Mic,
  Square,
  Volume2,
  Settings2,
  BookmarkPlus,
  Check,
  Gauge,
} from 'lucide-react';
import {
  speakText,
  startGentleRecognition,
  isSpeechRecognitionSupported,
} from '../utils/speech';
import { playGentleSuccess, playSoftTap } from '../utils/chime';

const PERSONAS = [
  {
    id: 'mia',
    code: 'MIA',
    name: '咖啡馆朋友 Mia',
    desc: '日常闲聊，先接话再给一句地道润色',
    starterEn: "Hey! Grab a warm cup and sit with me. What's on your mind today?",
    starterZh: '嗨！拿杯热饮坐会儿吧，今天在想什么？',
  },
  {
    id: 'david',
    code: 'DAVID',
    name: '海外买家 David',
    desc: '外贸聊天：样品、报价、交期、饭局寒暄',
    starterEn: 'Hi! Great to connect with you. How is business going this week?',
    starterZh: '你好！很高兴联系上，这周生意和工作顺利吗？',
  },
  {
    id: 'coach',
    code: 'COACH',
    name: '零基础陪练',
    desc: '只用初中简单词聊天，中英混说也能接住',
    starterEn: "Hi! Don't worry about grammar at all. How was your day in one or two words?",
    starterZh: '嗨！别管语法，用一两个词说说你今天过得怎么样？',
  },
];

function buildOfflineReply(userText) {
  const low = userText.toLowerCase();
  if (/price|quote|sample|moq|ship|order|factory|client|外贸|报价|样品|客户|订单/.test(low)) {
    return {
      replyEn: 'That sounds super clear! Could you send over a sample price list when you have a moment?',
      replyZh: '听起来非常清楚！你方便的时候能发我一份样品报价单吗？',
      polishedEn: "Sure! I'll send you a clear price list right away.",
      polishedZh: '没问题！我马上发一份清晰的报价表给您。',
      tip: '外贸回复资料请求，用 right away（马上）干脆又专业。',
    };
  }
  if (/tired|sleep|busy|exhaust|累|困|忙/.test(low)) {
    return {
      replyEn: 'Sounds like you worked really hard! What helps you unwind the most?',
      replyZh: '听起来今天挺累的，你平时做什么最放松？',
      polishedEn: "I'm a bit wiped out today, so I just want to take it easy.",
      polishedZh: '我今天有点累瘫了，就想轻松歇会儿。',
      tip: 'take it easy = 轻松歇会儿，比 have a rest 更地道。',
    };
  }
  if (/eat|food|dinner|lunch|coffee|tea|hungry|吃|饭|喝|咖啡|饿/.test(low)) {
    return {
      replyEn: 'Ooh, good food always fixes my mood! Want something warm or a quick snack?',
      replyZh: '好吃的永远最管用！想吃热乎正餐还是垫点小吃？',
      polishedEn: "I'm craving something warm right now.",
      polishedZh: '我现在特别想吃点热乎的。',
      tip: "I'm craving + 想吃的东西 = 特别馋……",
    };
  }
  return {
    replyEn: 'I love that! Tell me a little bit more—even two or three words is totally fine.',
    replyZh: '挺好！多跟我说说，回两三个词也行。',
    polishedEn: 'That sounds pretty nice to me.',
    polishedZh: '对我来说听起来挺不错的。',
    tip: '可以直接中英混着发，或者点右上角接入你自己的大模型接口开启自由深聊。',
  };
}

const QUICK_STARTERS = [
  "I'm a bit tired today.",
  'We can send you a sample this week.',
  'Let me check the price and get back to you.',
];

export default function FreeChatView({
  state,
  onUpdateAiConfig,
  onAddToReview,
  onSentencePracticed,
}) {
  const aiCfg = state.aiConfig || {};
  const [personaId, setPersonaId] = useState(aiCfg.persona || 'mia');
  const persona = PERSONAS.find((p) => p.id === personaId) || PERSONAS[0];

  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'ai',
      en: persona.starterEn,
      zh: persona.starterZh,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showApiConfig, setShowApiConfig] = useState(false);
  const [apiUrl, setApiUrl] = useState(aiCfg.baseUrl || '');
  const [apiKey, setApiKey] = useState(aiCfg.apiKey || '');
  const [apiModel, setApiModel] = useState(aiCfg.model || 'gpt-4o-mini');
  const [savedFlag, setSavedFlag] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recogRef = useRef(null);

  const hasLiveApi = Boolean(aiCfg.baseUrl && aiCfg.apiKey);

  const switchPersona = (nextId) => {
    const next = PERSONAS.find((p) => p.id === nextId) || PERSONAS[0];
    setPersonaId(nextId);
    onUpdateAiConfig({ ...aiCfg, persona: nextId });
    setMessages([{ id: `start-${Date.now()}`, role: 'ai', en: next.starterEn, zh: next.starterZh }]);
    speakText(next.starterEn, { rate: state.speechRate });
  };

  const sendMessage = async (textToSend) => {
    const clean = (textToSend ?? input).trim();
    if (!clean || loading) return;
    playSoftTap(state.soundEnabled);
    setInput('');

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: clean };
    const nextMsgs = [...messages, userMsg];
    setMessages(nextMsgs);
    setLoading(true);

    try {
      let result;
      if (hasLiveApi) {
        const endpoint = `${aiCfg.baseUrl.replace(/\/+$/, '')}/chat/completions`;
        const resp = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${aiCfg.apiKey}`,
          },
          body: JSON.stringify({
            model: aiCfg.model || 'gpt-4o-mini',
            temperature: 0.7,
            messages: [
              {
                role: 'system',
                content:
                  'You are a practical spoken English partner for a junior-high level Chinese adult learner. Reply with JSON ONLY: {"replyEn":"short natural reply","replyZh":"Chinese translation","polishedEn":"natural rephrasing of user message","polishedZh":"Chinese meaning","tip":"1 short Chinese tip"}.',
              },
              ...nextMsgs.slice(-6).map((m) => ({
                role: m.role === 'user' ? 'user' : 'assistant',
                content: m.role === 'user' ? m.text : m.en,
              })),
            ],
          }),
        });
        if (!resp.ok) throw new Error('API Error');
        const data = await resp.json();
        const raw = data.choices?.[0]?.message?.content || '{}';
        const match = raw.match(/\{[\s\S]*\}/);
        result = match ? JSON.parse(match[0]) : buildOfflineReply(clean);
      } else {
        await new Promise((r) => setTimeout(r, 320));
        result = buildOfflineReply(clean);
      }

      const aiMsg = {
        id: `a-${Date.now()}`,
        role: 'ai',
        en: result.replyEn,
        zh: result.replyZh,
        polishedEn: result.polishedEn,
        polishedZh: result.polishedZh,
        tip: result.tip,
      };
      setMessages((prev) => [...prev, aiMsg]);
      playGentleSuccess(state.soundEnabled);
      onSentencePracticed();
      speakText(aiMsg.en, { rate: state.speechRate });
    } catch {
      const fb = buildOfflineReply(clean);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'ai',
          en: fb.replyEn,
          zh: fb.replyZh,
          polishedEn: fb.polishedEn,
          polishedZh: fb.polishedZh,
          tip: '在线接口连接失败，已自动切回离线陪练模式。',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleMicToggle = () => {
    if (isListening) {
      if (recogRef.current) recogRef.current.stop();
      setIsListening(false);
      return;
    }
    const handle = startGentleRecognition({
      onInterim: (txt) => setInput(txt),
      onResult: (finalTxt) => setInput(finalTxt),
      onEnd: () => setIsListening(false),
      onError: () => setIsListening(false),
    });
    if (handle) {
      recogRef.current = handle;
      setIsListening(true);
    }
  };

  const handleSaveApi = () => {
    onUpdateAiConfig({
      ...aiCfg,
      baseUrl: apiUrl.trim(),
      apiKey: apiKey.trim(),
      model: apiModel.trim() || 'gpt-4o-mini',
    });
    setSavedFlag(true);
    setTimeout(() => {
      setSavedFlag(false);
      setShowApiConfig(false);
    }, 800);
  };

  return (
    <div className="wz-stack">
      <section className="neo-card vault-head">
        <div className="tape-band" style={{ background: '#BAE6FD' }}>
          <span className="tape-code">FREE CHAT · 自由陪练</span>
          <button
            type="button"
            className="neo-mini-btn text-btn"
            onClick={() => setShowApiConfig((v) => !v)}
          >
            <Settings2 size={12} strokeWidth={2.5} />
            <span>{hasLiveApi ? 'API 已连' : '接大模型'}</span>
          </button>
        </div>

        <div className="vault-head-body">
          <div className="tag-pick-row">
            {PERSONAS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`neo-chip ${personaId === p.id ? 'active' : ''}`}
                onClick={() => switchPersona(p.id)}
              >
                {p.code} · {p.name}
              </button>
            ))}
          </div>

          {showApiConfig && (
            <div className="hud-drawer" style={{ marginTop: 10 }}>
              <div className="drawer-row">
                <span className="drawer-label">API Base URL</span>
                <input
                  type="text"
                  className="neo-input mono"
                  value={apiUrl}
                  onChange={(e) => setApiUrl(e.target.value)}
                  placeholder="https://api.openai.com/v1"
                />
              </div>
              <div className="drawer-row">
                <span className="drawer-label">API Key</span>
                <input
                  type="password"
                  className="neo-input mono"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk-..."
                />
              </div>
              <div className="drawer-row">
                <span className="drawer-label">Model</span>
                <input
                  type="text"
                  className="neo-input mono"
                  value={apiModel}
                  onChange={(e) => setApiModel(e.target.value)}
                  placeholder="gpt-4o-mini"
                />
              </div>
              <div className="drawer-actions">
                <button type="button" className="neo-btn" onClick={() => setShowApiConfig(false)}>
                  关闭
                </button>
                <button type="button" className="neo-btn mint" onClick={handleSaveApi}>
                  <Check size={14} strokeWidth={2.5} /> {savedFlag ? '已保存' : '保存接口'}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Chat Log */}
      <div className="neo-card chat-board">
        {messages.map((m) =>
          m.role === 'user' ? (
            <div key={m.id} className="rp-line user">
              <div className="rp-box user">
                <div className="rp-en">{m.text}</div>
              </div>
              <span className="rp-tag user">P1</span>
            </div>
          ) : (
            <div key={m.id} className="rp-line npc" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
              <div className="rp-box npc" style={{ maxWidth: '100%' }}>
                <div className="between-row" style={{ marginBottom: 4 }}>
                  <span className="mono-tag lavender">{persona.code}</span>
                  <div className="hud-actions">
                    <button
                      type="button"
                      className="neo-mini-btn"
                      onClick={() => speakText(m.en, { rate: 0.75 })}
                    >
                      <Gauge size={12} strokeWidth={2.5} />
                    </button>
                    <button
                      type="button"
                      className="neo-mini-btn"
                      onClick={() => speakText(m.en, { rate: 1.0 })}
                    >
                      <Volume2 size={12} strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
                <div className="rp-en">{m.en}</div>
                <div className="rp-zh">{m.zh}</div>

                {m.polishedEn && (
                  <div className="polish-box">
                    <div className="between-row">
                      <span className="mono-tag mint">更地道说法</span>
                      <button
                        type="button"
                        className="text-switch-btn"
                        onClick={() =>
                          onAddToReview(
                            { en: m.polishedEn, zh: m.polishedZh, orderTip: m.tip },
                            '自由聊润色表达'
                          )
                        }
                      >
                        <BookmarkPlus size={12} strokeWidth={2.5} /> 记备忘
                      </button>
                    </div>
                    <div style={{ fontWeight: 800, fontSize: 13.5, marginTop: 4 }}>{m.polishedEn}</div>
                    <div style={{ fontSize: 12, color: '#52525B' }}>{m.polishedZh}</div>
                    {m.tip && <div style={{ fontSize: 11.5, color: '#52525B', marginTop: 4 }}>{m.tip}</div>}
                  </div>
                )}
              </div>
            </div>
          )
        )}
        {loading && <div className="mono-tag yellow">对方正在输入...</div>}
      </div>

      {/* Quick Starter Chips */}
      <div className="tag-pick-row">
        {QUICK_STARTERS.map((s) => (
          <button key={s} type="button" className="neo-chip" onClick={() => sendMessage(s)}>
            {s}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <form
        className="chat-input-bar"
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
      >
        {isSpeechRecognitionSupported() && (
          <button
            type="button"
            className={`neo-btn mic-square ${isListening ? 'coral' : 'yellow'}`}
            onClick={handleMicToggle}
          >
            {isListening ? <Square size={16} fill="currentColor" /> : <Mic size={17} strokeWidth={2.5} />}
          </button>
        )}
        <input
          type="text"
          className="neo-input"
          style={{ flex: 1 }}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="中英混说都行，随便发一句..."
        />
        <button type="submit" className="neo-btn ink">
          <Send size={15} strokeWidth={2.5} />
        </button>
      </form>
    </div>
  );
}

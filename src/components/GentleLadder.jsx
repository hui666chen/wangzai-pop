import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  Square,
  Volume2,
  Play,
  Check,
  ArrowRight,
  Turtle,
  Sparkles,
  BookmarkPlus,
} from 'lucide-react';
import SentenceCard from './SentenceCard';
import {
  speakText,
  startPrivateRecording,
  startGentleRecognition,
  compareSpokenGently,
  isSpeechRecognitionSupported,
} from '../utils/speech';
import { playGentleSuccess, playSoftTap } from '../utils/chime';

function renderRhythm(rhythmText) {
  if (!rhythmText) return null;
  const parts = rhythmText.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    return <span key={i}>{part}</span>;
  });
}

export default function GentleLadder({
  item,
  practiceMode = 'listen',
  speechRate = 0.75,
  assistLevel = 'nanny',
  voiceName = '',
  soundEnabled = true,
  isFavorite = false,
  inReview = false,
  actionLabel = '发送这句，继续下一轮',
  onToggleFavorite,
  onAddToReview,
  onWordReplayed,
  onComplete,
}) {
  // Step 1: 听清拆积木 | Step 2: 小声跟读(私密录音) | Step 3: 自信开麦(语音转文字)
  const [step, setStep] = useState(1);

  // Step 2: Private local recorder
  const [isRecording, setIsRecording] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [recordedUrl, setRecordedUrl] = useState('');
  const [recordError, setRecordError] = useState('');
  const recorderRef = useRef(null);
  const audioElRef = useRef(null);

  // Step 3: Gentle speech recognition
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [matchResult, setMatchResult] = useState(null);
  const [recogError, setRecogError] = useState('');
  const recogRef = useRef(null);

  useEffect(() => {
    setStep(1);
    setRecordedUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return '';
    });
    setRecordError('');
    setLiveTranscript('');
    setMatchResult(null);
    setRecogError('');
    return () => {
      if (recorderRef.current) recorderRef.current.stop();
      if (recogRef.current) recogRef.current.stop();
    };
  }, [item.en]);

  const handleToggleRecord = async () => {
    setRecordError('');
    if (isRecording) {
      if (recorderRef.current) recorderRef.current.stop();
      setIsRecording(false);
      return;
    }
    playSoftTap(soundEnabled);
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
      setRecordedUrl('');
    }
    const handle = await startPrivateRecording({
      onLevel: (lvl) => setAudioLevel(lvl),
      onStop: (url) => {
        setRecordedUrl(url);
        setIsRecording(false);
        playGentleSuccess(soundEnabled);
      },
      onError: (msg) => {
        setRecordError(msg);
        setIsRecording(false);
      },
    });
    if (handle) {
      recorderRef.current = handle;
      setIsRecording(true);
    }
  };

  const handlePlayMyVoice = () => {
    if (!recordedUrl) return;
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
    }
    const audio = new Audio(recordedUrl);
    audioElRef.current = audio;
    audio.play().catch(() => {});
  };

  const handleToggleRecognition = () => {
    setRecogError('');
    if (isRecognizing) {
      if (recogRef.current) recogRef.current.stop();
      setIsRecognizing(false);
      return;
    }
    playSoftTap(soundEnabled);
    setLiveTranscript('');
    setMatchResult(null);
    const handle = startGentleRecognition({
      onInterim: (txt) => setLiveTranscript(txt),
      onResult: (finalTxt) => {
        setLiveTranscript(finalTxt);
        const res = compareSpokenGently(item.en, finalTxt);
        setMatchResult(res);
        if (res.ratio >= 0.55) playGentleSuccess(soundEnabled);
      },
      onEnd: (finalTxt) => {
        setIsRecognizing(false);
        if (finalTxt && !matchResult) {
          const res = compareSpokenGently(item.en, finalTxt);
          setMatchResult(res);
        }
      },
      onError: (msg) => {
        setRecogError(msg);
        setIsRecognizing(false);
      },
    });
    if (handle) {
      recogRef.current = handle;
      setIsRecognizing(true);
    }
  };

  const handleFinish = () => {
    if (recorderRef.current) recorderRef.current.stop();
    if (recogRef.current) recogRef.current.stop();
    playGentleSuccess(soundEnabled);
    if (onComplete) onComplete(item);
  };

  return (
    <div className="ladder-card">
      {/* 3-Step Desensitization Tabs */}
      <div className="step-tabs" role="tablist" aria-label="三步阶梯练习">
        <button
          type="button"
          className={`step-tab ${step === 1 ? 'active' : ''}`}
          onClick={() => setStep(1)}
        >
          ① 听清拆词
        </button>
        <button
          type="button"
          className={`step-tab ${step === 2 ? 'active' : ''}`}
          onClick={() => setStep(2)}
        >
          ② 小声跟读
        </button>
        <button
          type="button"
          className={`step-tab ${step === 3 ? 'active' : ''}`}
          onClick={() => setStep(3)}
        >
          ③ 自信开麦
        </button>
      </div>

      {/* STEP 1: Listen & Dissect (Zero speaking pressure) */}
      {step === 1 && (
        <div>
          <SentenceCard
            item={item}
            speechRate={speechRate}
            assistLevel={assistLevel}
            voiceName={voiceName}
            isFavorite={isFavorite}
            inReview={inReview}
            defaultShowBlocks={true}
            onToggleFavorite={onToggleFavorite}
            onAddToReview={onAddToReview}
            onWordReplayed={onWordReplayed}
          />
          <div
            style={{
              marginTop: 14,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 8,
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            {practiceMode === 'listen' ? (
              <>
                <button type="button" className="btn-soft" onClick={() => setStep(2)}>
                  🎧 想顺便小声跟读一下
                </button>
                <button type="button" className="btn-primary" onClick={handleFinish}>
                  {actionLabel} <ArrowRight size={15} />
                </button>
              </>
            ) : (
              <>
                <button type="button" className="btn-ghost" onClick={handleFinish}>
                  今天不想开口，直接发送 →
                </button>
                <button type="button" className="btn-primary" onClick={() => setStep(2)}>
                  下一步：小声跟读（不打分） <ArrowRight size={15} />
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* STEP 2: Whisper & Private Recording Compare (No grades, no uploads) */}
      {step === 2 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="rhythm-box">
            <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginBottom: 4 }}>
              🎵 跟着高亮的重音轻轻读出来（小声念给自己听就行，不打分）：
            </div>
            <div>{renderRhythm(item.rhythm || item.en)}</div>
            {item.zh && (
              <div style={{ fontSize: 13, color: 'var(--ink-sub)', marginTop: 6 }}>{item.zh}</div>
            )}
          </div>

          <div className="mic-stage">
            <div style={{ fontSize: 12.5, color: 'var(--ink-sub)' }}>
              🔒 <strong>纯本地私密录音</strong>：不上传、不打分、不亮红叉，录完只有你能听到
            </div>

            <button
              type="button"
              className={`mic-orb ${isRecording ? 'recording' : ''}`}
              onClick={handleToggleRecord}
              aria-label={isRecording ? '停止录音' : '开始私密录音'}
            >
              {isRecording ? <Square size={24} fill="currentColor" /> : <Mic size={26} />}
            </button>

            {isRecording ? (
              <>
                <div className="wave-bars">
                  {[0.5, 0.9, 1.0, 0.75, 0.95, 0.6].map((mult, idx) => (
                    <div
                      key={idx}
                      className="wave-bar"
                      style={{ height: `${Math.max(6, Math.min(24, 6 + audioLevel * 24 * mult))}px` }}
                    />
                  ))}
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--sage-deep)', fontWeight: 600 }}>
                  正在轻轻录下你的声音… 读完再点一下方块停止
                </div>
              </>
            ) : (
              <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
                {recordedUrl ? '录好啦！点下面左右对比听听看 ✨' : '点按钮录下自己跟读，也可以直接默读跳过'}
              </div>
            )}

            <div className="compare-row">
              <button
                type="button"
                className="btn-soft"
                onClick={() => speakText(item.en, { rate: 0.75, voiceName })}
              >
                <Turtle size={14} /> 标准慢读
              </button>
              <button
                type="button"
                className="btn-soft"
                onClick={() => speakText(item.en, { rate: 1.0, voiceName })}
              >
                <Volume2 size={14} /> 标准常速
              </button>
              {recordedUrl && (
                <button type="button" className="btn-sage" onClick={handlePlayMyVoice}>
                  <Play size={14} fill="currentColor" /> 听我的录音
                </button>
              )}
            </div>

            {recordError && <div className="gentle-notice">{recordError}</div>}
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 8,
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            {practiceMode === 'speak' ? (
              <>
                <button type="button" className="btn-ghost" onClick={handleFinish}>
                  先直接发送 →
                </button>
                <button type="button" className="btn-primary" onClick={() => setStep(3)}>
                  去试试开麦识别 <ArrowRight size={15} />
                </button>
              </>
            ) : (
              <>
                <button type="button" className="btn-soft" onClick={() => setStep(3)}>
                  🎤 顺便试试开麦转文字
                </button>
                <button type="button" className="btn-primary" onClick={handleFinish}>
                  <Check size={15} /> 我跟读好啦，继续
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* STEP 3: Open Mic Speech-to-Text (Gentle matching, zero harsh grades) */}
      {step === 3 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <SentenceCard
            item={item}
            speechRate={speechRate}
            assistLevel={assistLevel}
            voiceName={voiceName}
            isFavorite={isFavorite}
            inReview={inReview}
            compact={true}
            matchedWords={matchResult ? matchResult.wordStates : null}
            onToggleFavorite={onToggleFavorite}
            onAddToReview={onAddToReview}
            onWordReplayed={onWordReplayed}
          />

          <div className="mic-stage">
            <div style={{ fontSize: 12.5, color: 'var(--ink-sub)' }}>
              ✨ 开口说出上面这句，看看屏幕能不能听懂（认出的词会亮起温柔的抹茶绿）
            </div>

            <button
              type="button"
              className={`mic-orb ${isRecognizing ? 'recording' : ''}`}
              onClick={handleToggleRecognition}
              aria-label={isRecognizing ? '停止识别' : '开始语音识别'}
            >
              {isRecognizing ? <Square size={24} fill="currentColor" /> : <Mic size={26} />}
            </button>

            <div style={{ fontSize: 13, color: isRecognizing ? 'var(--sage-deep)' : 'var(--ink-muted)' }}>
              {isRecognizing
                ? '正在认真听你说… 说完停顿 1 秒会自动结束'
                : isSpeechRecognitionSupported()
                  ? '轻点麦克风，慢慢说完全没关系'
                  : '当前浏览器不支持实时转文字，可以直接用第 ② 步录音对比哦'}
            </div>

            {liveTranscript && (
              <div
                style={{
                  width: '100%',
                  background: '#fffdf9',
                  border: '1px solid var(--border)',
                  borderRadius: 12,
                  padding: '9px 12px',
                  fontSize: 14,
                  textAlign: 'left',
                }}
              >
                <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>屏幕听到的内容：</div>
                <div style={{ fontWeight: 700, color: 'var(--ink-main)' }}>“{liveTranscript}”</div>
              </div>
            )}

            {matchResult && (
              <div className="gentle-feedback">
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Sparkles size={15} /> {matchResult.feedback}
                </div>
                {matchResult.trickyWords.length > 0 && onAddToReview && (
                  <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                    <span style={{ fontSize: 12, opacity: 0.9 }}>
                      可以点上面的词再听听：{matchResult.trickyWords.slice(0, 4).join(' · ')}
                    </span>
                    <button
                      type="button"
                      className="btn-soft"
                      style={{ padding: '4px 10px', fontSize: 12, background: '#fffdf9' }}
                      onClick={() =>
                        onAddToReview(
                          item,
                          `开麦时这几个词还不够熟：${matchResult.trickyWords.slice(0, 3).join('、')}`
                        )
                      }
                    >
                      <BookmarkPlus size={13} /> 顺手放进易错小本本
                    </button>
                  </div>
                )}
              </div>
            )}

            {recogError && <div className="gentle-notice">{recogError}</div>}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <button type="button" className="btn-soft" onClick={() => setStep(2)}>
              ← 回去再听听
            </button>
            <button type="button" className="btn-primary" onClick={handleFinish}>
              {actionLabel} <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

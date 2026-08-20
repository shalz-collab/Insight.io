import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, Dataset } from '../types';
import { 
  X, 
  Send, 
  Bot, 
  User, 
  Loader2, 
  HelpCircle, 
  ArrowRight,
  Database,
  RefreshCw,
  Copy,
  Check,
  BrainCircuit
} from 'lucide-react';

interface AiAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeDataset: Dataset;
}

const QUICK_PROMPTS = [
  'Explain the top correlation in this dataset',
  'What data hygiene improvements are recommended?',
  'Summarize the next quarter forecast trajectory',
  'Simulate a +5% price increase impact on margin',
  'Give me 3 prioritized tactical executive recommendations',
];

export const AiAssistantDrawer: React.FC<AiAssistantDrawerProps> = ({
  isOpen,
  onClose,
  activeDataset,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-msg',
      role: 'assistant',
      content: `Hello! I am your **InsightHub AI Decision Co-Pilot**. I am actively connected to **"${activeDataset?.name || 'Active Dataset'}"** (${activeDataset?.rawData?.length || 0} rows, Quality Score: ${activeDataset?.qualityReport?.score}/100).\n\nAsk me about statistical distributions, correlation insights, Holt-Winters forecasts, what-if sensitivity simulations, or executive recommendations!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Update initial message when dataset changes
  useEffect(() => {
    if (activeDataset) {
      setMessages((prev) => {
        if (prev.length <= 1) {
          return [
            {
              id: 'init-msg',
              role: 'assistant',
              content: `Switched context to **"${activeDataset.name}"** (${activeDataset.rawData.length} rows, Quality Score: ${activeDataset.qualityReport.score}/100).\n\nHow can I help you analyze this dataset?`,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            },
          ];
        }
        return prev;
      });
    }
  }, [activeDataset?.id]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputValue.trim();
    if (!query || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Build lightweight dataset context summary
      const datasetContext = {
        name: activeDataset.name,
        category: activeDataset.category,
        rowCount: activeDataset.rawData.length,
        columnCount: activeDataset.columns.length,
        qualityScore: activeDataset.qualityReport.score,
        grade: activeDataset.qualityReport.grade,
        numericColumns: activeDataset.numericColumns,
        categoricalColumns: activeDataset.categoricalColumns,
        sampleColumnStats: activeDataset.columns
          .filter((c) => c.type === 'number')
          .slice(0, 4)
          .map((c) => ({
            name: c.name,
            mean: c.mean,
            min: c.min,
            max: c.max,
            stdDev: c.stdDev,
          })),
        issues: activeDataset.qualityReport.issues,
      };

      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage].map((m) => ({
            role: m.role,
            content: m.content,
          })),
          datasetContext,
        }),
      });

      const data = await res.json();
      const assistantMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: data.reply || 'Analysis completed.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-err-${Date.now()}`,
          role: 'assistant',
          content: `Unable to process query via cloud intelligence. Deterministic statistics remain fully operational in the dashboard tabs. Error: ${err.message}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: `init-${Date.now()}`,
        role: 'assistant',
        content: `Chat cleared. Ready for your questions on **"${activeDataset.name}"**.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[460px] bg-white shadow-2xl border-l border-slate-200 flex flex-col transition-transform duration-300 animate-in slide-in-from-right">
      
      {/* Header */}
      <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#187594] flex items-center justify-center text-sky-200">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-white flex items-center gap-1.5 font-display">
              InsightHub AI Assistant
            </h3>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-300">
              <Database className="w-3 h-3 text-[#38bdf8]" />
              <span className="truncate max-w-[200px]">{activeDataset.name}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={handleResetChat}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            title="Reset Conversation"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            title="Close Drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Dataset Context Bar */}
      <div className="px-4 py-2 bg-slate-100 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
        <span>Context: <strong>{activeDataset.rawData.length} rows</strong> • <strong>{activeDataset.columns.length} columns</strong></span>
        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold text-[10px]">
          Score {activeDataset.qualityReport.score}%
        </span>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isUser
                    ? 'bg-slate-700 text-white'
                    : 'bg-[#187594] text-white shadow-xs'
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`group relative max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed ${
                  isUser
                    ? 'bg-slate-900 text-white rounded-tr-xs'
                    : 'bg-white text-slate-800 border border-slate-200/80 shadow-xs rounded-tl-xs'
                }`}
              >
                <div className="whitespace-pre-wrap font-sans">
                  {msg.content}
                </div>

                <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-100/30 text-[10px] text-slate-400">
                  <span>{msg.timestamp}</span>
                  {!isUser && (
                    <button
                      onClick={() => handleCopy(msg.id, msg.content)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-slate-700 flex items-center gap-1"
                      title="Copy response"
                    >
                      {copiedId === msg.id ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex gap-3">
            <div className="w-7 h-7 rounded-lg bg-[#187594] text-white flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white rounded-2xl p-3.5 border border-slate-200 text-xs text-slate-600 shadow-xs flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#187594]" />
              <span>Analyzing dataset & evaluating econometric models...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompt Chips */}
      <div className="p-3 bg-white border-t border-slate-200">
        <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 mb-2">
          <HelpCircle className="w-3 h-3" />
          <span>Recommended Analytical Inquiries:</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.slice(0, 3).map((prompt, i) => (
            <button
              key={i}
              onClick={() => handleSendMessage(prompt)}
              disabled={isLoading}
              className="text-[11px] bg-slate-100 hover:bg-sky-50 hover:text-[#187594] hover:border-sky-200 border border-slate-200 text-slate-700 px-2.5 py-1 rounded-lg text-left transition-colors flex items-center gap-1"
            >
              <span>{prompt}</span>
              <ArrowRight className="w-2.5 h-2.5 opacity-60" />
            </button>
          ))}
        </div>
      </div>

      {/* Input Box */}
      <div className="p-3 bg-white border-t border-slate-200">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          <input
            id="ai-assistant-input"
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask about data, correlations, or what-if..."
            className="flex-1 bg-slate-50 text-slate-900 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#187594] focus:bg-white transition-all"
            disabled={isLoading}
          />
          <button
            id="btn-ai-send"
            type="submit"
            disabled={!inputValue.trim() || isLoading}
            className="p-2.5 rounded-xl bg-[#187594] text-white hover:bg-[#135e77] disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-xs"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

    </div>
  );
};

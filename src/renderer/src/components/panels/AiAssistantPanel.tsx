import React, { useState, useRef, useEffect } from 'react'
import { Sparkles, Send, X, Bot, User, Loader2 } from 'lucide-react'
import { useAppStore } from '../../store/appStore'
import { askEngineeringAssistant } from '../../services/geminiService'

export const AiAssistantPanel: React.FC = () => {
  const {
    showAiPanel,
    toggleAiPanel,
    aiMessages,
    addAiMessage,
    aiLoading,
    setAiLoading,
    project,
    simulationJobs,
    activeJobId
  } = useAppStore()

  const [input, setInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const activeJob = simulationJobs.find(j => j.id === activeJobId)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [aiMessages])

  if (!showAiPanel) return null

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input
    if (!query.trim() || aiLoading) return

    addAiMessage({ role: 'user', content: query })
    setInput('')
    setAiLoading(true)

    try {
      const response = await askEngineeringAssistant(query, {
        project,
        activeJob
      })
      addAiMessage({ role: 'assistant', content: response })
    } catch (err) {
      addAiMessage({
        role: 'assistant',
        content: `⚠️ Engineering Assistant Error: ${err instanceof Error ? err.message : String(err)}`
      })
    } finally {
      setAiLoading(false)
    }
  }

  const quickPrompts = [
    'Suggest optimal material for high-temperature bracket (350°C)',
    'Generate CalculiX boundary conditions for 25 kN vertical force',
    'Evaluate von Mises stress vs yield for ASTM A36 steel',
    'Check part geometry for CNC machinability & undercuts'
  ]

  return (
    <div className="w-80 h-full bg-surface-200 border-l border-border flex flex-col select-none shadow-panel z-20">
      {/* Header */}
      <div className="panel-header flex items-center justify-between bg-gradient-to-r from-blue-900/30 to-indigo-900/30">
        <span className="flex items-center gap-1.5 text-blue-300 font-bold">
          <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
          LEO AI — Engineering Copilot
        </span>
        <button onClick={toggleAiPanel} className="text-slate-400 hover:text-white">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 text-xs">
        {aiMessages.length === 0 ? (
          <div className="space-y-3 pt-2">
            <div className="p-3 bg-surface-300/80 rounded border border-border text-slate-300 text-2xs leading-relaxed">
              👋 I am <strong>Leo AI</strong>, your CAE/CAD engineering specialist. Ask me about B-Rep topology, CalculiX input decks, OpenFOAM CFD setups, or material selection.
            </div>

            <div className="space-y-1.5">
              <span className="text-2xs text-slate-500 uppercase tracking-wider font-semibold block">
                Quick Engineering Prompts:
              </span>
              {quickPrompts.map((qp, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(qp)}
                  className="w-full text-left p-1.5 bg-surface-300 hover:bg-white/5 border border-border/80 rounded text-2xs text-slate-300 hover:text-white transition-colors"
                >
                  {qp}
                </button>
              ))}
            </div>
          </div>
        ) : (
          aiMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-3 h-3 text-white" />
                </div>
              )}
              <div
                className={`max-w-[85%] rounded px-2.5 py-1.5 text-2xs leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-accent-blue text-white'
                    : 'bg-surface-300 border border-border text-slate-200'
                }`}
              >
                {msg.content}
              </div>
              {msg.role === 'user' && (
                <div className="w-5 h-5 rounded-full bg-slate-600 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-3 h-3 text-white" />
                </div>
              )}
            </div>
          ))
        )}

        {aiLoading && (
          <div className="flex items-center gap-2 text-2xs text-slate-400">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-accent-blue" />
            <span>Consulting engineering solver models...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-2 border-t border-border bg-surface-300 flex items-center gap-1.5">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask Leo about materials, loads, G-code..."
          className="input-field flex-1"
        />
        <button
          onClick={() => handleSend()}
          disabled={aiLoading || !input.trim()}
          className="p-1.5 bg-accent-blue hover:bg-blue-500 disabled:opacity-50 text-white rounded transition-colors"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}

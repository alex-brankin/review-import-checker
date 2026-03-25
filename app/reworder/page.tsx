"use client"

import { useState, useEffect } from "react"
import { MessageSquare, Copy, RefreshCw, AlertTriangle, Check, ShieldAlert, Save, History, Trash2, ExternalLink, XCircle } from "lucide-react"
import { cn } from "@/lib/utils"
// We'll import the logic directly for this demo, or call it via server action if we strictly wanted one.
// For simplicity in this client component, calling the async function directly is fine for a mock.
import { rewordMessage, ReworderInput, ReworderOutput } from "@/lib/mock-reworder"

interface SavedDraft {
    id: string
    timestamp: number
    input: ReworderInput
    output: ReworderOutput
}

export default function ReworderPage() {
    const [input, setInput] = useState<ReworderInput>({
        channel: "livechat",
        type: "reword_customer",
        tone: "professional_empathy",
        includeApology: false,
        askClarification: false,
        isTechnicalNote: false,
        context: "",
        keyFacts: "",
        customerName: "",
        agentName: "",
    })

    const [output, setOutput] = useState<ReworderOutput | null>(null)
    const [isGenerating, setIsGenerating] = useState(false)
    const [copied, setCopied] = useState(false)
    const [drafts, setDrafts] = useState<SavedDraft[]>([])
    const [showDrafts, setShowDrafts] = useState(false)

    // Load drafts & agent name on mount
    useEffect(() => {
        const savedDrafts = localStorage.getItem("reworder_drafts")
        const savedAgentName = localStorage.getItem("reworder_agent_name")
        if (savedDrafts) {
            try { setDrafts(JSON.parse(savedDrafts)) } catch (e) { }
        }
        if (savedAgentName) {
            setInput(prev => ({ ...prev, agentName: savedAgentName }))
        }
    }, [])

    // Sync drafts to localStorage
    const saveDrafts = (newDrafts: SavedDraft[]) => {
        localStorage.setItem("reworder_drafts", JSON.stringify(newDrafts))
        setDrafts(newDrafts)
    }

    const updateAgentName = (name: string) => {
        setInput(prev => ({ ...prev, agentName: name }))
        localStorage.setItem("reworder_agent_name", name)
    }

    const handleGenerate = async () => {
        setIsGenerating(true)
        setCopied(false)
        try {
            const result = await rewordMessage(input)
            setOutput(result)
        } finally {
            setIsGenerating(false)
        }
    }

    const handleCopy = () => {
        if (output?.text) {
            navigator.clipboard.writeText(output.text)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        }
    }

    const handleSaveDraft = () => {
        if (!output) return
        const newDraft: SavedDraft = {
            id: Math.random().toString(36).substring(7),
            timestamp: Date.now(),
            input: { ...input },
            output: { ...output }
        }
        const updated = [newDraft, ...drafts].slice(0, 20)
        saveDrafts(updated)
    }

    const loadDraft = (draft: SavedDraft) => {
        setInput(draft.input)
        setOutput(draft.output)
        setShowDrafts(false)
    }

    const deleteDraft = (id: string) => {
        const updated = drafts.filter(d => d.id !== id)
        saveDrafts(updated)
    }

    const fillSample = () => {
        setInput(prev => ({
            ...prev,
            channel: "email",
            isTechnicalNote: true,
            context: "DB connection timeout on node-4. session-id e45. user needs to clear cache or wait 5m for auto-recover.",
            customerName: "Alex",
        }))
    }

    return (
        <div className="max-w-5xl mx-auto py-12 px-6">
            <div className="flex justify-between items-end mb-12">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 mb-2">Reworder</h1>
                    <p className="text-sm text-zinc-500 font-medium">Smart technical note translation for REVIEWS.io</p>
                </div>
                <div className="flex items-center gap-6">
                    <div className="max-w-[200px]">
                        <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1.5 block ml-0.5">Agent Name</label>
                        <input
                            type="text"
                            className="w-full h-10 px-3 rounded-lg border border-zinc-200 bg-white font-semibold text-sm focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all outline-none"
                            placeholder="Your name..."
                            value={input.agentName}
                            onChange={e => updateAgentName(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={() => setShowDrafts(!showDrafts)}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all border shadow-sm mt-5",
                            showDrafts ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-50"
                        )}
                    >
                        <History className="w-3.5 h-3.5" />
                        History
                        {drafts.length > 0 && <span className="ml-1 opacity-60">({drafts.length})</span>}
                    </button>
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-10 relative">
                {/* Drafts Sidebar */}
                {showDrafts && (
                    <div className="absolute top-0 right-0 w-80 bg-white shadow-2xl rounded-3xl border border-gray-100 z-50 animate-in slide-in-from-right-4 duration-300 h-full max-h-[700px] flex flex-col overflow-hidden">
                        <div className="p-4 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                            <h3 className="font-bold text-gray-900">Recent Drafts</h3>
                            <button onClick={() => setShowDrafts(false)} className="text-gray-400 hover:text-gray-600">
                                <XCircle className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 space-y-3">
                            {drafts.length === 0 ? (
                                <div className="p-8 text-center text-gray-400 text-sm italic">No saved drafts.</div>
                            ) : (
                                drafts.map(draft => (
                                    <div key={draft.id} className="group p-3 rounded-2xl bg-white border border-gray-100 hover:border-blue-200 hover:shadow-sm transition-all cursor-pointer" onClick={() => loadDraft(draft)}>
                                        <div className="flex justify-between items-start mb-1">
                                            <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">{draft.input.channel}</span>
                                            <button onClick={(e) => { e.stopPropagation(); deleteDraft(draft.id); }} className="p-1 opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-500 transition-all">
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                        <p className="text-xs text-gray-600 line-clamp-2 italic mb-1">"{draft.output.text}"</p>
                                        <div className="text-[10px] text-gray-300">{new Date(draft.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}

                {/* Left: Input */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-zinc-100">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-sm font-bold text-zinc-900 uppercase tracking-tight flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-indigo-500" />
                                Configuration
                            </h2>
                            <div className="flex gap-1 bg-zinc-50 p-1 rounded-lg border border-zinc-100">
                                {["livechat", "email", "ticket"].map((c) => (
                                    <button
                                        key={c}
                                        onClick={() => setInput({ ...input, channel: c as any })}
                                        className={cn(
                                            "px-4 py-1.5 rounded-lg text-xs font-bold transition-all uppercase tracking-widest",
                                            input.channel === c ? "bg-white text-indigo-600 shadow-sm" : "text-gray-400 hover:text-gray-700"
                                        )}
                                    >
                                        {c}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-5">
                            {/* Technical Checkbox Simple */}
                            <label className={cn(
                                "flex items-center gap-3 p-4 rounded-xl border transition-all cursor-pointer",
                                input.isTechnicalNote ? "bg-indigo-50/50 border-indigo-200" : "bg-white border-zinc-100 hover:border-zinc-200"
                            )}>
                                <input
                                    type="checkbox"
                                    className="w-4 h-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
                                    checked={input.isTechnicalNote}
                                    onChange={e => setInput({ ...input, isTechnicalNote: e.target.checked })}
                                />
                                <div className="flex-1">
                                    <div className="font-bold text-xs text-zinc-900">Translate Technical Note</div>
                                    <div className="text-[10px] font-medium text-zinc-400">Reword T2/T3 jargon for customers</div>
                                </div>
                                <ShieldAlert className={cn("w-4 h-4", input.isTechnicalNote ? "text-indigo-500" : "text-zinc-300")} />
                            </label>

                            {/* Main Content */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Context / Customer Message</label>
                                <textarea
                                    className="w-full h-40 rounded-xl border border-zinc-200 bg-white p-4 text-sm font-medium focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all placeholder:text-zinc-300 outline-none resize-none"
                                    placeholder="Paste notes here..."
                                    value={input.context}
                                    onChange={e => setInput({ ...input, context: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Customer Name</label>
                                    <input
                                        type="text"
                                        className="w-full h-10 rounded-lg border border-zinc-200 bg-white px-3 text-sm font-semibold focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all outline-none"
                                        placeholder="Optional..."
                                        value={input.customerName}
                                        onChange={e => setInput({ ...input, customerName: e.target.value })}
                                    />
                                </div>
                                <div className="flex items-center gap-4 justify-end pt-5">
                                    <label className="flex items-center gap-2 cursor-pointer group">
                                        <input
                                            type="checkbox"
                                            className="w-4 h-4 rounded border-gray-300 text-blue-600"
                                            checked={input.includeApology}
                                            onChange={e => setInput({ ...input, includeApology: e.target.checked })}
                                        />
                                        <span className="text-xs font-bold text-zinc-500 group-hover:text-zinc-900 transition-colors">Apology</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer group">
                                        <input
                                            type="checkbox"
                                            className="w-4 h-4 rounded border-gray-300 text-blue-600"
                                            checked={input.askClarification}
                                            onChange={e => setInput({ ...input, askClarification: e.target.checked })}
                                        />
                                        <span className="text-xs font-bold text-zinc-500 group-hover:text-zinc-900 transition-colors">Ask SKU</span>
                                    </label>
                                </div>
                            </div>

                            <div className="pt-2 flex justify-between items-center">
                                <button onClick={fillSample} className="text-[10px] font-bold text-indigo-500 hover:text-indigo-600 transition-colors uppercase tracking-widest">Try Sample</button>
                                <div className="flex gap-4">
                                    <button onClick={() => setInput({ ...input, context: "", customerName: "" })} className="text-xs font-bold text-zinc-400 hover:text-zinc-600 px-2">Clear</button>
                                    <button
                                        onClick={handleGenerate}
                                        disabled={!input.context || isGenerating}
                                        className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold text-xs shadow-md shadow-indigo-100 hover:bg-indigo-700 hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50 disabled:translate-y-0 disabled:shadow-none flex items-center gap-2"
                                    >
                                        <RefreshCw className={cn("w-3.5 h-3.5", isGenerating && "animate-spin")} />
                                        {isGenerating ? "Processing..." : "Generate Message"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right: Output */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-zinc-100 h-full flex flex-col min-h-[580px]">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-sm font-bold text-zinc-900 uppercase tracking-tight flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                                Review Result
                            </h2>
                            {output && (
                                <button onClick={handleSaveDraft} className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold text-zinc-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                                    <Save className="w-3 h-3" /> Save Draft
                                </button>
                            )}
                        </div>

                        {!output ? (
                            <div className="flex-1 flex flex-col items-center justify-center text-zinc-300 border border-dashed border-zinc-100 rounded-xl bg-zinc-50/50">
                                <MessageSquare className="w-10 h-10 mb-3 opacity-20" />
                                <p className="font-semibold text-xs uppercase tracking-widest opacity-40">Awaiting Input</p>
                            </div>
                        ) : (
                            <div className="flex-1 flex flex-col animate-in fade-in slide-in-from-bottom-2 duration-400">
                                <div className="flex-1 bg-zinc-50/80 rounded-xl p-5 mb-6 text-zinc-800 leading-relaxed font-semibold text-sm border border-zinc-100 shadow-inner overflow-y-auto">
                                    {output.text}
                                </div>
                                <div className="flex gap-4 mb-8">
                                    <button
                                        onClick={handleCopy}
                                        className="flex-1 h-12 flex items-center justify-center gap-2 bg-zinc-900 text-white rounded-xl shadow-lg hover:bg-zinc-800 transition-all font-bold text-xs"
                                    >
                                        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                        {copied ? "COPIED" : "COPY TO CLIPBOARD"}
                                    </button>
                                </div>

                                <div className="space-y-3">
                                    <div className="px-4 py-3 bg-emerald-50/50 border border-emerald-100 rounded-xl flex items-center justify-between text-emerald-800 font-bold text-[10px] uppercase tracking-wider">
                                        <div className="flex items-center gap-2">
                                            <div className="w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center">
                                                <Check className="w-2.5 h-2.5 text-emerald-600" />
                                            </div>
                                            Policy Compliant
                                        </div>
                                        <ExternalLink className="w-3 h-3 opacity-30" />
                                    </div>

                                    {output.safetyFlags.length > 0 && (
                                        <div className="bg-orange-50/50 border border-orange-100 rounded-xl p-4">
                                            <h3 className="text-[10px] font-bold text-orange-800 mb-2 flex items-center gap-2 uppercase tracking-widest">Safety Check</h3>
                                            <div className="space-y-1.5">
                                                {output.safetyFlags.map((flag, i) => (
                                                    <div key={i} className="text-[10px] font-bold text-orange-700 flex items-start gap-2">
                                                        <AlertTriangle className="w-3 h-3 text-orange-500 shrink-0" /> {flag}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

"use client"

import { useState } from "react"
import { 
    MessageSquareWarning, 
    Upload, 
    FileText, 
    Send, 
    Loader2, 
    CheckCircle2, 
    Copy, 
    RefreshCcw,
    X,
    FileCode,
    MessageCircle
} from "lucide-react"
import { cn } from "@/lib/utils"

export default function ObjectionHandlerPage() {
    const [file, setFile] = useState<File | null>(null)
    const [transcript, setTranscript] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [response, setResponse] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [copied, setCopied] = useState(false)

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0]
        if (!selectedFile) return

        if (selectedFile.type !== "text/plain" && !selectedFile.name.endsWith(".pdf")) {
            setError("Please upload a .txt or .pdf file.")
            return
        }

        setFile(selectedFile)
        setError(null)

        // For simple TXT files, we can read them immediately
        if (selectedFile.type === "text/plain") {
            const text = await selectedFile.text()
            setTranscript(text)
        } else {
            setTranscript(`[File attached: ${selectedFile.name}]`)
        }
    }

    const handleSubmit = async () => {
        if (!transcript && !file) {
            setError("Please provide a transcript or upload a file.")
            return
        }

        setIsLoading(true)
        setResponse(null)
        setError(null)

        const formData = new FormData()
        if (file) formData.append("file", file)
        formData.append("transcript", transcript)

        try {
            const res = await fetch("/api/objection", {
                method: "POST",
                body: formData,
            })

            if (!res.ok) {
                const data = await res.json()
                throw new Error(data.error || "Failed to analyze transcript")
            }

            const data = await res.json()
            setResponse(data.text)
        } catch (err: any) {
            setError(err.message)
        } finally {
            setIsLoading(false)
        }
    }

    const copyToClipboard = () => {
        if (!response) return
        navigator.clipboard.writeText(response)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    return (
        <div className="max-w-6xl mx-auto py-12 px-6">
            <div className="flex items-center justify-between mb-12">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-amber-100 rounded-lg text-amber-600">
                            <MessageSquareWarning className="w-6 h-6" />
                        </div>
                        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">Objection Handler</h1>
                    </div>
                    <p className="text-gray-500 font-medium">Draft the perfect rebuttal for difficult customer scenarios.</p>
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-10">
                {/* Left: Input */}
                <div className="space-y-6">
                    <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
                        <div className="flex items-center gap-2 mb-6 text-gray-400">
                            <MessageCircle className="w-4 h-4" />
                            <span className="text-[10px] font-bold uppercase tracking-widest">Conversation Context</span>
                        </div>

                        <div className="space-y-6">
                            {/* File Upload Area */}
                            <div className={cn(
                                "relative group border-2 border-dashed rounded-2xl p-8 transition-all flex flex-col items-center justify-center gap-4 text-center",
                                file ? "bg-amber-50/30 border-amber-200" : "bg-gray-50/50 border-gray-200 hover:border-amber-300 hover:bg-white"
                            )}>
                                {!file ? (
                                    <>
                                        <div className="p-4 bg-white rounded-2xl shadow-sm group-hover:scale-110 transition-transform duration-300">
                                            <Upload className="w-6 h-6 text-amber-500" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900 text-sm">Upload Intercom Chat</p>
                                            <p className="text-xs text-gray-400 mt-1">Accepts .txt or .pdf exports</p>
                                        </div>
                                        <input 
                                            type="file" 
                                            className="absolute inset-0 opacity-0 cursor-pointer" 
                                            accept=".txt,.pdf"
                                            onChange={handleFileChange}
                                        />
                                    </>
                                ) : (
                                    <div className="flex items-center justify-between w-full px-4">
                                        <div className="flex items-center gap-4">
                                            <div className="p-3 bg-white rounded-xl shadow-sm">
                                                {file.name.endsWith(".txt") ? <FileText className="w-5 h-5 text-amber-500" /> : <FileCode className="w-5 h-5 text-amber-500" />}
                                            </div>
                                            <div className="text-left">
                                                <p className="font-bold text-gray-900 text-sm truncate max-w-[150px]">{file.name}</p>
                                                <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">{(file.size / 1024).toFixed(1)} KB</p>
                                            </div>
                                        </div>
                                        <button 
                                            onClick={() => {setFile(null); setTranscript("");}}
                                            className="p-2 hover:bg-white rounded-full text-gray-400 hover:text-red-500 transition-all"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="relative">
                                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                                    <div className="w-full border-t border-gray-100"></div>
                                </div>
                                <div className="relative flex justify-center text-xs uppercase tracking-widest font-bold">
                                    <span className="bg-white px-3 text-gray-300">Or Paste Manually</span>
                                </div>
                            </div>

                            <textarea
                                className="w-full h-64 rounded-2xl border border-gray-100 bg-gray-50/50 p-6 text-sm font-medium focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all placeholder:text-gray-300 outline-none resize-none"
                                placeholder="Paste the latest customer messages here..."
                                value={transcript}
                                onChange={(e) => setTranscript(e.target.value)}
                            />

                            {error && (
                                <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-xs font-bold text-red-600 flex items-center gap-2">
                                    <X className="w-4 h-4" />
                                    {error}
                                </div>
                            )}

                            <button
                                onClick={handleSubmit}
                                disabled={isLoading || (!transcript && !file)}
                                className="w-full h-14 bg-gray-900 hover:bg-black disabled:bg-gray-200 text-white rounded-2xl font-bold flex items-center justify-center gap-3 transition-all active:scale-[0.98]"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Analyzing Transcript...
                                    </>
                                ) : (
                                    <>
                                        <Send className="w-5 h-5" />
                                        Generate Best Response
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right: Output */}
                <div className="h-full flex flex-col">
                    {!response && !isLoading ? (
                        <div className="flex-1 min-h-[500px] border-2 border-dashed border-gray-100 rounded-3xl flex flex-col items-center justify-center text-gray-300 p-12 text-center bg-gray-50/20">
                            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-sm">
                                <MessageSquareWarning className="w-8 h-8 opacity-20" />
                            </div>
                            <p className="font-bold text-lg text-gray-400">Analysis Pending</p>
                            <p className="text-sm max-w-xs mt-2">Upload a chat or paste transcript details to see the optimal handling strategy.</p>
                        </div>
                    ) : (
                        <div className={cn(
                            "flex-1 bg-white p-8 rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.06)] flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-500",
                            isLoading && "opacity-50 pointer-events-none grayscale"
                        )}>
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-2 text-amber-600">
                                    <CheckCircle2 className="w-5 h-5" />
                                    <span className="text-[10px] font-bold uppercase tracking-widest">Recommended Rebuttal</span>
                                </div>
                                <div className="flex gap-2">
                                    <button 
                                        onClick={handleSubmit}
                                        className="p-2.5 rounded-xl hover:bg-gray-50 text-gray-500 transition-colors border border-gray-100"
                                        title="Regenerate"
                                    >
                                        <RefreshCcw className="w-4 h-4" />
                                    </button>
                                    <button 
                                        onClick={copyToClipboard}
                                        className={cn(
                                            "flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all",
                                            copied ? "bg-emerald-500 text-white shadow-lg shadow-emerald-200" : "bg-gray-900 text-white shadow-lg shadow-gray-200 hover:bg-black"
                                        )}
                                    >
                                        {copied ? (
                                            <>
                                                <CheckCircle2 className="w-4 h-4" />
                                                Copied
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="w-4 h-4" />
                                                Copy Response
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>

                            <div className="flex-1 bg-gray-50/50 rounded-2xl p-8 text-gray-800 leading-relaxed font-medium text-sm border border-gray-100 whitespace-pre-wrap">
                                {response}
                            </div>

                            <div className="mt-8 p-4 bg-amber-50 rounded-2xl border border-amber-100">
                                <p className="text-[10px] font-bold text-amber-700 uppercase tracking-widest mb-1">Strategy Focus</p>
                                <p className="text-xs text-amber-600 leading-relaxed">
                                    This response is optimized to acknowledge concerns first, then provide value-driven pivots to move the conversation forward.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

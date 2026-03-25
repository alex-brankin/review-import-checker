"use client"

import { useState } from "react"
import { FileUpload } from "@/components/FileUpload"
import { UrlInput } from "@/components/UrlInput"
import { ResultsDashboard } from "@/components/ResultsDashboard"
import { VerificationResult } from "@/lib/types"
import { ArrowRight, Loader2, Settings, FileText, XCircle, ShieldAlert, Shield } from "lucide-react"
import { cn } from "@/lib/utils"

export default function ReviewCheckerPage() {
    const [file, setFile] = useState<File | null>(null)
    const [url, setUrl] = useState("")
    // New State: Source Type & Paste Input
    const [sourceType, setSourceType] = useState<"url" | "paste">("url")
    const [skipOnline, setSkipOnline] = useState(false)
    const [pastedSource, setPastedSource] = useState("")
    const [sourcePlatform, setSourcePlatform] = useState("trustpilot")

    // New State: Duplicate Settings
    const [duplicateLogic, setDuplicateLogic] = useState<"strict" | "fuzzy" | "id">("strict")

    const [type, setType] = useState<"product" | "company">("product")
    const [isLoading, setIsLoading] = useState(false)
    const [result, setResult] = useState<VerificationResult | null>(null)
    const [error, setError] = useState("")

    const handleVerify = async () => {
        if (!file) {
            setError("Please provide a CSV file.")
            return
        }

        if (!skipOnline) {
            if (sourceType === "url" && !url) {
                setError("Please provide a source URL.")
                return
            }
            if (sourceType === "paste" && !pastedSource) {
                setError("Please paste the source reviews.")
                return
            }
        }

        setIsLoading(true)
        setError("")
        setResult(null)

        const formData = new FormData()
        formData.append("file", file)
        formData.append("type", type)
        formData.append("sourceType", sourceType)
        formData.append("duplicateLogic", duplicateLogic)

        if (sourceType === "url") formData.append("url", skipOnline ? "" : url)
        if (sourceType === "paste") formData.append("pastedSource", skipOnline ? "" : pastedSource)
        formData.append("sourcePlatform", sourcePlatform)

        try {
            const res = await fetch("/api/verify", {
                method: "POST",
                body: formData,
            })

            if (!res.ok) {
                throw new Error("Verification failed")
            }

            const data = await res.json()
            setResult(data)
        } catch (err) {
            setError("An error occurred during verification. Please try again.")
        } finally {
            setIsLoading(false)
        }
    }

    const reset = () => {
        setFile(null)
        setUrl("")
        setPastedSource("")
        setResult(null)
        setError("")
    }

    const fillSample = () => {
        setSourceType("paste")
        setPastedSource(JSON.stringify([
            { "rating": 5, "author": "John D.", "content": "Absolutely fantastic service, would recommend to anyone!" },
            { "rating": 4, "author": "Sarah M.", "content": "Very good experience, though shipping took a day longer than expected." },
            { "rating": 5, "author": "Mike R.", "content": "Best experience I've had with this type of tool." }
        ], null, 2))
        setDuplicateLogic("fuzzy")

        // Note: We can't easily "upload" a file via JS for safety reasons,
        // but we'll show a message to the user to use the sample CSV from the downloads if available.
        alert("Sample source data loaded. Please upload the 'sample-reviews.csv' if you have it, or any CSV with matching content to see the validation in action.")
    }

    return (
        <div className="max-w-4xl mx-auto py-8 px-4">
            <div className="mb-8 flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-bold text-gray-900 tracking-tight mb-2">
                        Review Import Checker
                    </h1>
                    <p className="text-lg text-gray-500 max-w-2xl">
                        Validate customer reviews against live sources to ensure data integrity and prevent fraudulent imports.
                    </p>
                </div>
                {!result && (
                    <button
                        onClick={fillSample}
                        className="text-sm font-semibold text-blue-600 bg-blue-50 px-4 py-2 rounded-xl hover:bg-blue-100 transition-colors"
                    >
                        Try with Sample
                    </button>
                )}
            </div>

            <div className="">
                {!result ? (
                    <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 p-1">
                        <div className="p-8 space-y-10">
                            {/* Step 1: Upload */}
                            <section className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">1</div>
                                        <h2 className="text-xl font-bold text-gray-900">Upload Reviews CSV</h2>
                                    </div>
                                    <div className="bg-gray-100 p-1 rounded-xl flex gap-1">
                                        <button
                                            onClick={() => setType("product")}
                                            className={cn(
                                                "px-4 py-2 text-sm font-semibold rounded-lg transition-all",
                                                type === "product" ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-900"
                                            )}
                                        >
                                            Product
                                        </button>
                                        <button
                                            onClick={() => setType("company")}
                                            className={cn(
                                                "px-4 py-2 text-sm font-semibold rounded-lg transition-all",
                                                type === "company" ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-900"
                                            )}
                                        >
                                            Company
                                        </button>
                                    </div>
                                </div>
                                <FileUpload
                                    onFileSelect={setFile}
                                    selectedFile={file}
                                    onClear={() => setFile(null)}
                                />
                                <p className="text-[11px] text-gray-400 font-medium px-1">REQUIRED COLUMNS: <code className="bg-gray-100 px-1 rounded">rating</code>, <code className="bg-gray-100 px-1 rounded">review_text</code></p>
                            </section>

                            {/* Step 2: Source */}
                            <section className="space-y-6 pt-6 border-t border-gray-50">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">2</div>
                                    <h2 className="text-xl font-bold text-gray-900">Verification Source</h2>
                                </div>

                                <div className="space-y-6">
                                    {/* Source Type Toggle */}
                                    <div className="flex gap-2 p-1 bg-gray-50 rounded-2xl w-fit">
                                        <button
                                            onClick={() => setSourceType("url")}
                                            className={cn("px-6 py-2.5 rounded-xl text-sm font-bold transition-all",
                                                sourceType === "url" ? "bg-white shadow-md text-blue-600" : "text-gray-500"
                                            )}
                                        >
                                            Source URL
                                        </button>
                                        <button
                                            onClick={() => setSourceType("paste")}
                                            className={cn("px-6 py-2.5 rounded-xl text-sm font-bold transition-all",
                                                sourceType === "paste" ? "bg-white shadow-md text-blue-600" : "text-gray-500"
                                            )}
                                        >
                                            Paste List
                                        </button>
                                    </div>

                                    {/* Source Inputs */}
                                    {sourceType === "url" && (
                                        <div className="space-y-4 bg-gray-50/50 p-6 rounded-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
                                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                                <div className="col-span-1">
                                                    <p className="text-[10px] font-bold text-gray-400 uppercase mb-1.5 ml-1">Platform</p>
                                                    <select
                                                        className="w-full h-[46px] text-sm font-bold rounded-xl border-gray-100 shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-white"
                                                        value={sourcePlatform}
                                                        onChange={(e) => setSourcePlatform(e.target.value)}
                                                    >
                                                        <option value="trustpilot">Trustpilot</option>
                                                        <option value="google">Google Maps</option>
                                                        <option value="g2">G2 Crowd</option>
                                                        <option value="other">Generic / Other</option>
                                                    </select>
                                                </div>
                                                <div className="col-span-3">
                                                    <p className="text-[10px] font-bold text-gray-400 uppercase mb-1.5 ml-1">Profile URL</p>
                                                    <UrlInput
                                                        value={url}
                                                        onChange={setUrl}
                                                        error={error && !url ? "URL is required" : undefined}
                                                        csvOnly={skipOnline}
                                                        onCsvOnlyChange={setSkipOnline}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {sourceType === "paste" && (
                                        <div className="animate-in fade-in zoom-in-95 duration-200">
                                            <p className="text-[10px] font-bold text-gray-400 uppercase mb-1.5 ml-1">Paste Reviews (JSON or Text List)</p>
                                            <textarea
                                                className="w-full h-40 rounded-2xl border-gray-100 shadow-sm focus:border-blue-500 focus:ring-blue-500 font-mono text-sm p-4 bg-gray-50/50"
                                                placeholder={`[{"rating": 5, "content": "..."}] OR line-by-line text`}
                                                value={pastedSource}
                                                onChange={(e) => setPastedSource(e.target.value)}
                                            />
                                        </div>
                                    )}

                                    {skipOnline && sourceType === "url" && (
                                        <div className="p-6 bg-blue-50/50 border border-blue-100 rounded-2xl animate-in fade-in zoom-in-95 duration-200">
                                            <p className="text-sm font-medium text-blue-700 flex items-center gap-2">
                                                <Shield className="w-4 h-4" />
                                                Only local file checks (spam, duplicates, formatting) will be performed.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </section>

                            {/* Step 3: Settings */}
                            <section className="bg-blue-600 rounded-3xl p-8 text-white shadow-lg shadow-blue-200">
                                <div className="flex items-start gap-4">
                                    <div className="p-2 bg-white/20 rounded-xl">
                                        <Settings className="w-6 h-6 text-white" />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-xl font-bold mb-4">Fraud Detection Settings</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {[
                                                { id: "strict", label: "Strict Analysis", desc: "Exact content & identity match" },
                                                { id: "fuzzy", label: "Fuzzy Logic", desc: "Detects paraphrased duplicates" },
                                                { id: "id", label: "ID Match", desc: "Checks for external system IDs" },
                                            ].map((opt) => (
                                                <button
                                                    key={opt.id}
                                                    onClick={() => setDuplicateLogic(opt.id as any)}
                                                    className={cn(
                                                        "flex flex-col items-start p-4 rounded-2xl border-2 text-left transition-all",
                                                        duplicateLogic === opt.id
                                                            ? "bg-white text-blue-600 border-white shadow-md animate-in zoom-in-95"
                                                            : "bg-blue-500/30 border-blue-400 text-blue-100 hover:bg-blue-500/50"
                                                    )}
                                                >
                                                    <span className="font-bold text-sm uppercase tracking-wider mb-1">{opt.label}</span>
                                                    <span className="text-xs opacity-80">{opt.desc}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Action */}
                            <div className="pt-6 flex flex-col gap-4">
                                <button
                                    onClick={handleVerify}
                                    disabled={!file || (!skipOnline && sourceType === "url" && !url) || (!skipOnline && sourceType === "paste" && !pastedSource) || isLoading}
                                    className={cn(
                                        "w-full relative h-[64px] text-lg font-bold text-white transition-all duration-300 bg-blue-600 rounded-2xl hover:bg-blue-700 hover:shadow-xl hover:shadow-blue-200 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed",
                                        isLoading && "cursor-wait"
                                    )}
                                >
                                    {isLoading ? (
                                        <div className="flex items-center justify-center gap-3">
                                            <Loader2 className="w-6 h-6 animate-spin text-white/80" />
                                            <span>Running Cross-Analysis...</span>
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-center gap-2">
                                            <span>Begin Verification</span>
                                            <ArrowRight className="w-5 h-5" />
                                        </div>
                                    )}
                                </button>
                                {error && (
                                    <div className="bg-red-50 p-4 rounded-xl border border-red-100 animate-in slide-in-from-top-2">
                                        <p className="text-red-600 text-sm font-semibold flex items-center gap-2">
                                            <XCircle className="w-4 h-4" />
                                            {error}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ) : (
                    <ResultsDashboard results={result} reset={reset} />
                )}
            </div>
        </div>
    )
}

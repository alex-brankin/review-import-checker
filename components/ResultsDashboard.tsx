import { useState } from "react"
import { VerificationResult } from "@/lib/types"
import { CheckCircle, AlertTriangle, XCircle, Star, BarChart3, Download, Copy, Share2, ShieldAlert, List, Search } from "lucide-react"
import { cn } from "@/lib/utils"

interface ResultsDashboardProps {
    results: VerificationResult
    reset: () => void
}

export function ResultsDashboard({ results, reset }: ResultsDashboardProps) {
    const [showManualScan, setShowManualScan] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")

    const getScoreColor = (score: number) => {
        if (score >= 80) return "text-green-600 bg-green-50 border-green-200"
        if (score >= 50) return "text-yellow-600 bg-yellow-50 border-yellow-200"
        return "text-red-600 bg-red-50 border-red-200"
    }

    const exportReport = () => {
        const report = [
            `T1 Support Dashboard - Review Verification Report`,
            `Generated: ${new Date().toLocaleString()}`,
            `-------------------------------------------`,
            `Credibility Score: ${results.credibilityScore}/100`,
            `-------------------------------------------`,
            `CSV STATS:`,
            `Total Reviews: ${results.csvStats.total}`,
            `Average Rating: ${results.csvStats.average.toFixed(2)}`,
            `-------------------------------------------`,
            `ONLINE STATS:`,
            `Total Reviews: ${results.onlineStats?.total || 'N/A'}`,
            `Average Rating: ${results.onlineStats?.average.toFixed(2) || 'N/A'}`,
            `-------------------------------------------`,
            `VERIFICATION SUMMARY:`,
            `Match Count: ${results.matchCount}`,
            `Missing Count: ${results.missingCount}`,
            `-------------------------------------------`,
            `FLAGGED REVIEWS (${results.flaggedReviews.length}):`,
            ...results.flaggedReviews.map(r => `- [${r.severity.toUpperCase()}] ID: ${r.id} | Reason: ${r.reason} | Author: ${r.author || 'N/A'}`),
            `-------------------------------------------`,
            `WARNINGS:`,
            ...results.warnings.map(w => `- ${w}`),
            `-------------------------------------------`,
            `SCORE BREAKDOWN:`,
            ...results.scoreBreakdown.map(b => `- ${b}`)
        ].join("\n")

        const blob = new Blob([report], { type: "text/plain" })
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `verification-report-${new Date().getTime()}.txt`
        a.click()
        URL.revokeObjectURL(url)
    }

    return (
        <div className="w-full max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            {/* Action Bar */}
            <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                <button
                    onClick={reset}
                    className="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
                >
                    ← Start New Verification
                </button>
                <div className="flex gap-2">
                    <button
                        onClick={() => setShowManualScan(!showManualScan)}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all border",
                            showManualScan
                                ? "bg-gray-900 text-white border-gray-900"
                                : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                        )}
                    >
                        <List className="w-4 h-4" />
                        {showManualScan ? "Hide Reviews" : "Manual Scan All"}
                    </button>
                    <button
                        onClick={exportReport}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-all shadow-sm active:scale-95"
                    >
                        <Download className="w-4 h-4" />
                        Export Report
                    </button>
                </div>
            </div>

            {/* Score Card */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="text-center md:text-left">
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Credibility Score</h2>
                        <p className="text-gray-500">Based on cross-reference analysis</p>
                    </div>
                    <div className="text-center">
                        <div className="relative inline-flex items-center justify-center">
                            <svg className="w-32 h-32 transform -rotate-90">
                                <circle
                                    className="text-gray-200"
                                    strokeWidth="8"
                                    stroke="currentColor"
                                    fill="transparent"
                                    r="58"
                                    cx="64"
                                    cy="64"
                                />
                                <circle
                                    className={cn(
                                        "transition-all duration-1000 ease-out",
                                        results.credibilityScore >= 80 ? "text-green-500" :
                                            results.credibilityScore >= 50 ? "text-yellow-500" : "text-red-500"
                                    )}
                                    strokeWidth="8"
                                    strokeDasharray={365}
                                    strokeDashoffset={365 - (365 * results.credibilityScore) / 100}
                                    strokeLinecap="round"
                                    stroke="currentColor"
                                    fill="transparent"
                                    r="58"
                                    cx="64"
                                    cy="64"
                                />
                            </svg>
                            <span className={cn("absolute text-4xl font-bold",
                                results.credibilityScore >= 80 ? "text-green-600" :
                                    results.credibilityScore >= 50 ? "text-yellow-600" : "text-red-600"
                            )}>
                                {results.credibilityScore}
                            </span>
                        </div>
                        <p className="mt-2 text-sm font-medium text-gray-500">Credibility Score</p>
                    </div>

                    {/* Score Breakdown */}
                    {results.scoreBreakdown && results.scoreBreakdown.length > 0 && (
                        <div className="max-w-xs text-left bg-gray-50 rounded-xl p-4 text-xs text-gray-600 space-y-2 border border-gray-100">
                            <p className="font-semibold text-gray-700 mb-1 flex items-center gap-1.5">
                                <BarChart3 className="w-3.5 h-3.5" />
                                Analysis Breakdown
                            </p>
                            {results.scoreBreakdown.map((item, i) => (
                                <p key={i} className="flex items-start gap-2">
                                    <span className="mt-1 w-1 h-1 rounded-full bg-blue-400 flex-shrink-0" />
                                    {item}
                                </p>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Manual Scan View */}
            {showManualScan && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-in slide-in-from-top-4 duration-300">
                    <div className="p-6 border-b border-gray-50 bg-gray-50/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h3 className="font-bold text-gray-900">Manual Review Scan</h3>
                            <p className="text-xs text-gray-500">Scanning {results.allReviews?.length || 0} total reviews from CSV</p>
                        </div>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search comments or authors..."
                                className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none w-full md:w-64"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="bg-gray-50/50 text-gray-400 font-bold text-[10px] uppercase tracking-wider">
                                    <th className="px-6 py-4">Rating</th>
                                    <th className="px-6 py-4">Order ID</th>
                                    <th className="px-6 py-4">Customer</th>
                                    <th className="px-6 py-4">Title & Comment</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {results.allReviews?.filter(r =>
                                    r.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                    r.author?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                    r.orderId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                    r.title?.toLowerCase().includes(searchQuery.toLowerCase())
                                ).map((review, i) => (
                                    <tr key={i} className="hover:bg-blue-50/30 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex gap-0.5">
                                                {[...Array(5)].map((_, idx) => (
                                                    <Star key={idx} className={cn("w-3 h-3", idx < review.rating ? "fill-amber-400 text-amber-400" : "text-gray-200")} />
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="font-mono text-xs text-gray-500">{review.orderId || "—"}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="font-bold text-gray-900">{review.author}</div>
                                            <div className="text-[10px] text-gray-400 font-mono">{review.email}</div>
                                        </td>
                                        <td className="px-6 py-4 max-w-xl">
                                            {review.title && <div className="font-bold text-gray-900 text-xs mb-1 uppercase tracking-tight">{review.title}</div>}
                                            <div className="text-gray-600 italic line-clamp-3 text-sm leading-relaxed">
                                                "{review.content}"
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* CSV Stats */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                            <FileTextIcon className="w-5 h-5" />
                        </div>
                        <h3 className="font-semibold text-gray-900">Import File Data</h3>
                    </div>
                    <StatRow label="Total Reviews" value={results.csvStats.total} />
                    <StatRow label="Average Rating" value={results.csvStats.average.toFixed(2)} />
                    <div className="mt-6 space-y-2">
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Star Distribution</p>
                        {[5, 4, 3, 2, 1].map((star) => (
                            <StarBar
                                key={star}
                                star={star}
                                count={results.csvStats.stars[star as keyof typeof results.csvStats.stars]}
                                total={results.csvStats.total}
                            />
                        ))}
                    </div>
                </div>

                {/* Online Stats */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                            <GlobeIcon className="w-5 h-5" />
                        </div>
                        <h3 className="font-semibold text-gray-900">Source Source Data</h3>
                    </div>
                    {results.onlineStats ? (
                        <>
                            <StatRow label="Total Reviews" value={results.onlineStats.total} />
                            <StatRow label="Average Rating" value={results.onlineStats.average.toFixed(2)} />
                            <StatRow label="Match Count" value={results.matchCount} />
                            <StatRow label="Missing Count" value={results.missingCount} />
                            <div className="mt-6 flex items-center justify-center p-6 bg-emerald-50 rounded-xl border border-emerald-100">
                                <div className="text-center">
                                    <p className="text-2xl font-bold text-emerald-700">{Math.round((results.matchCount / (results.onlineStats.total || 1)) * 100)}%</p>
                                    <p className="text-xs text-emerald-600 font-medium uppercase tracking-wider">Match Rate</p>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="h-40 flex flex-col items-center justify-center text-gray-400 text-sm gap-2">
                            <GlobeIcon className="w-8 h-8 opacity-20" />
                            <span>No source data for comparison</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Flagged Reviews (Suspicious) */}
            <div className={cn("border rounded-2xl overflow-hidden transition-colors shadow-sm",
                results.flaggedReviews.length > 0 ? "border-red-100 bg-white" : "border-green-100 bg-green-50/30"
            )}>
                <div className={cn("p-6 flex items-center justify-between",
                    results.flaggedReviews.length > 0 ? "bg-red-50/50" : ""
                )}>
                    <div className={cn("flex items-center gap-3",
                        results.flaggedReviews.length > 0 ? "text-red-800" : "text-green-800"
                    )}>
                        {results.flaggedReviews.length > 0 ? <AlertTriangle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
                        <h3 className="font-semibold text-lg">
                            {results.flaggedReviews.length > 0 ? `Suspicious Activity (${results.flaggedReviews.length})` : "No Suspicious Activity"}
                        </h3>
                    </div>
                    {results.flaggedReviews.length > 0 && (
                        <span className="text-xs font-bold px-2 py-1 bg-red-100 text-red-700 rounded-lg">REQUIRES REVIEW</span>
                    )}
                </div>

                {results.flaggedReviews.length > 0 ? (
                    <div className="p-6 pt-0 space-y-4 max-h-[500px] overflow-y-auto">
                        {results.flaggedReviews.map((review, i) => (
                            <div key={i} className="bg-white p-5 rounded-2xl border border-gray-100 hover:border-red-200 transition-all shadow-sm">
                                <div className="flex items-center justify-between mb-4">
                                    <span className={cn("text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg",
                                        review.severity === "high" ? "text-red-700 bg-red-100" :
                                            review.severity === "medium" ? "text-amber-700 bg-amber-100" :
                                                "text-blue-700 bg-blue-100"
                                    )}>
                                        {review.reason}
                                    </span>
                                    <span className="text-xs text-gray-400 font-mono">Row ID: {review.id}</span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-4 bg-gray-50/50 p-3 rounded-xl border border-gray-50">
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-bold text-gray-400 uppercase">Author</p>
                                        <p className="font-semibold text-gray-900">{review.author || "—"}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-bold text-gray-400 uppercase">Email</p>
                                        <p className="font-semibold text-gray-900 break-all">{review.email || "—"}</p>
                                    </div>
                                </div>
                                {(review.reviewTitle || review.reviewText) && (
                                    <div className="space-y-2">
                                        <p className="text-[10px] font-bold text-gray-400 uppercase">Content Analysis</p>
                                        <div className="bg-white p-4 rounded-xl text-sm text-gray-700 border border-gray-100 italic">
                                            {review.reviewTitle && <p className="font-bold mb-1 non-italic">{review.reviewTitle}</p>}
                                            {review.reviewText && <p>"{review.reviewText}"</p>}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="p-10 text-center">
                        <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-4 opacity-50" />
                        <p className="text-green-700 font-medium">Verification Successful</p>
                        <p className="text-sm text-green-600 mt-1 max-w-md mx-auto">
                            All imported reviews passed automated checks. No duplicates, generic content, or identity fraud patterns detected.
                        </p>
                    </div>
                )}
            </div>

            {/* Missing Reviews Component */}
            {results.missingReviews && results.missingReviews.length > 0 && (
                <div className="bg-white border border-rose-200 rounded-2xl overflow-hidden shadow-sm">
                    <div className="p-6 bg-rose-50/50 flex items-center justify-between border-b border-rose-100">
                        <div className="flex items-center gap-3 text-rose-800">
                            <ShieldAlert className="w-5 h-5 text-rose-600" />
                            <h3 className="font-semibold text-lg">Omitted from Import ({results.missingReviews.length})</h3>
                        </div>
                        <span className="text-xs font-bold text-rose-600 uppercase tracking-widest bg-white px-2 py-1 rounded-lg border border-rose-100">
                            Action Required
                        </span>
                    </div>
                    <div className="p-6 max-h-[400px] overflow-y-auto space-y-3 bg-white">
                        <div className="mb-4 text-sm text-rose-700/70 italic">
                            These reviews were found in the online source but are missing from your uploaded CSV.
                        </div>
                        {results.missingReviews.map((review, i) => (
                            <div key={i} className="flex gap-4 p-4 rounded-xl border border-rose-50 bg-white hover:border-rose-200 transition-all">
                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-rose-100 flex items-center justify-center text-xs font-bold text-rose-600">
                                    {i + 1}
                                </div>
                                <div className="flex-1 space-y-1">
                                    <div className="flex items-center gap-2">
                                        <p className="text-sm font-bold text-gray-900">{review.author}</p>
                                        <div className="flex gap-0.5">
                                            {[...Array(5)].map((_, i) => (
                                                <Star key={i} className={cn("w-3 h-3", i < review.rating ? "fill-amber-400 text-amber-400" : "text-gray-200")} />
                                            ))}
                                        </div>
                                    </div>
                                    <p className="text-sm text-gray-600 italic">"{review.content}"</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Warnings */}
            {results.warnings.length > 0 && (
                <div className={cn("border rounded-2xl p-6 transition-all",
                    results.warnings.some(w => w.includes("skipped")) ? "bg-gray-50 border-gray-200" : "bg-amber-50 border-amber-200 shadow-sm"
                )}>
                    <div className={cn("flex items-center gap-3 mb-4",
                        results.warnings.some(w => w.includes("skipped")) ? "text-gray-600" : "text-amber-800"
                    )}>
                        <AlertTriangle className="w-5 h-5 transition-transform animate-pulse" />
                        <h3 className="font-semibold text-lg">Analysis Warnings</h3>
                    </div>
                    <ul className="space-y-3">
                        {results.warnings.map((warning, i) => (
                            <li key={i} className={cn("flex items-start gap-3 p-3 rounded-xl bg-white/50 text-sm border border-transparent",
                                warning.includes("skipped") ? "text-gray-600 border-gray-100" : "text-amber-700 border-amber-100"
                            )}>
                                <span className={cn("mt-1.5 w-2 h-2 rounded-full flex-shrink-0",
                                    warning.includes("skipped") ? "bg-gray-300" : "bg-amber-400"
                                )} />
                                {warning}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    )
}

function StatRow({ label, value }: { label: string; value: string | number }) {
    return (
        <div className="flex justify-between items-center py-3 border-b border-gray-50 last:border-0 group">
            <span className="text-sm text-gray-500 font-medium group-hover:text-gray-700 transition-colors">{label}</span>
            <span className="font-bold text-gray-900">{value}</span>
        </div>
    )
}

function StarBar({ star, count, total }: { star: number; count: number; total: number }) {
    const percentage = total > 0 ? (count / total) * 100 : 0
    return (
        <div className="flex items-center gap-3 text-sm">
            <div className="flex items-center gap-1.5 w-12 text-gray-600 font-medium">
                <span>{star}</span>
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            </div>
            <div className="flex-1 h-2.5 bg-gray-100 rounded-full overflow-hidden shadow-inner">
                <div
                    className={cn("h-full rounded-full transition-all duration-700",
                        star >= 4 ? "bg-blue-500" : star >= 3 ? "bg-blue-400" : "bg-blue-300"
                    )}
                    style={{ width: `${percentage}%` }}
                />
            </div>
            <div className="w-10 text-right text-gray-500 font-mono text-xs">
                {count}
            </div>
        </div>
    )
}

function FileTextIcon({ className }: { className?: string }) {
    return (
        <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" x2="8" y1="13" y2="13" />
            <line x1="16" x2="8" y1="17" y2="17" />
            <line x1="10" x2="8" y1="9" y2="9" />
        </svg>
    )
}

function GlobeIcon({ className }: { className?: string }) {
    return (
        <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="2" x2="22" y1="12" y2="12" />
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
    )
}


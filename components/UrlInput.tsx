"use client"

import { Link as LinkIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface UrlInputProps {
    value: string
    onChange: (value: string) => void
    error?: string
    csvOnly: boolean
    onCsvOnlyChange: (checked: boolean) => void
}

export function UrlInput({ value, onChange, error, csvOnly, onCsvOnlyChange }: UrlInputProps) {
    const getSource = (url: string) => {
        if (url.includes("trustpilot.com")) return { name: "Trustpilot", color: "bg-green-100 text-green-700" }
        if (url.includes("google.com")) return { name: "Google Reviews", color: "bg-blue-100 text-blue-700" }
        if (url.includes("yelp.com")) return { name: "Yelp", color: "bg-red-100 text-red-700" }
        return null
    }

    const source = getSource(value)

    return (
        <div className="w-full max-w-md mx-auto">
            <div className="flex justify-end items-center mb-2">
                {source && !csvOnly && (
                    <span className={cn("text-xs font-medium px-2.5 py-0.5 rounded-full", source.color)}>
                        {source.name}
                    </span>
                )}
            </div>
            <div className="relative group mb-4">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
                    <LinkIcon className="w-4 h-4" />
                </div>
                <input
                    type="url"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    disabled={csvOnly}
                    placeholder="https://trustpilot.com/review/..."
                    className={cn(
                        "block w-full pl-10 pr-3 py-3 border rounded-xl text-sm transition-all duration-200 outline-none",
                        "bg-white text-gray-900 placeholder:text-gray-400",
                        csvOnly && "bg-gray-100 text-gray-400 cursor-not-allowed",
                        error && !csvOnly
                            ? "border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
                            : "border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 hover:border-gray-400"
                    )}
                />
            </div>

            <div className="flex items-center gap-2.5">
                <input
                    type="checkbox"
                    id="csvOnly"
                    checked={csvOnly}
                    onChange={(e) => onCsvOnlyChange(e.target.checked)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="csvOnly" className="text-sm text-gray-600 select-none cursor-pointer">
                    Skip online verification
                </label>
            </div>
            {error && !csvOnly && (
                <p className="mt-1.5 text-xs text-red-500 animate-in slide-in-from-top-1">
                    {error}
                </p>
            )}
        </div>
    )
}

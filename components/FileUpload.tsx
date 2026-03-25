"use client"

import { Upload, FileText, X } from "lucide-react"
import { useState, useCallback } from "react"
import { cn } from "@/lib/utils"

interface FileUploadProps {
    onFileSelect: (file: File) => void
    selectedFile: File | null
    onClear: () => void
}

export function FileUpload({ onFileSelect, selectedFile, onClear }: FileUploadProps) {
    const [isDragging, setIsDragging] = useState(false)

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(true)
    }, [])

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(false)
    }, [])

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault()
            setIsDragging(false)
            const file = e.dataTransfer.files[0]
            if (file && file.type === "text/csv") {
                onFileSelect(file)
            } else {
                alert("Please upload a valid CSV file.")
            }
        },
        [onFileSelect]
    )

    const handleFileInput = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0]
            if (file) {
                onFileSelect(file)
            }
        },
        [onFileSelect]
    )

    return (
        <div className="w-full max-w-md mx-auto">
            {!selectedFile ? (
                <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={cn(
                        "relative border-2 border-dashed rounded-xl p-10 transition-all duration-200 ease-in-out cursor-pointer flex flex-col items-center justify-center gap-3 group",
                        isDragging
                            ? "border-blue-500 bg-blue-50/50 scale-[1.01]"
                            : "border-gray-300 hover:border-blue-400 hover:bg-gray-50"
                    )}
                >
                    <input
                        type="file"
                        accept=".csv"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-50"
                        onChange={handleFileInput}
                    />
                    <div className={cn(
                        "p-3 rounded-full bg-blue-50 text-blue-600 transition-transform duration-200 group-hover:scale-105 relative z-10",
                        isDragging && "scale-105 bg-blue-100"
                    )}>
                        <Upload className="w-6 h-6" />
                    </div>
                    <div className="text-center relative z-10">
                        <p className="text-sm font-medium text-gray-900">
                            Drop CSV file here or click to browse
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                            CSV format only
                        </p>
                    </div>
                </div>
            ) : (
                <div className="relative border border-blue-200 bg-blue-50/40 rounded-xl p-4 flex items-center gap-4 animate-in fade-in slide-in-from-bottom-2">
                    <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                        <FileText className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                            {selectedFile.name}
                        </p>
                        <p className="text-xs text-gray-500">
                            {(selectedFile.size / 1024).toFixed(1)} KB
                        </p>
                    </div>
                    <button
                        onClick={onClear}
                        className="p-1.5 hover:bg-blue-100 rounded-full text-gray-400 hover:text-blue-600 transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}
        </div>
    )
}

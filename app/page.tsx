"use client"

import Link from "next/link"
import { MessageSquareText, FileCheck, ArrowRight, Shield, MessageSquareWarning } from "lucide-react"

export default function DashboardHome() {
    return (
        <div className="max-w-6xl mx-auto py-12 px-6">
            <div className="text-center mb-16">
                <h1 className="text-5xl font-extrabold text-gray-900 tracking-tight mb-6">
                    T1 Support Dashboard
                </h1>
                <p className="text-xl text-gray-500 max-w-2xl mx-auto">
                    Internal intelligence suite for engineering-grade support and customer success.
                </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
                {/* Tool 1 Card */}
                <Link
                    href="/reworder"
                    className="group block p-8 bg-white rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] hover:border-indigo-100 transition-all duration-300"
                >
                    <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 mb-8 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                        <MessageSquareText className="w-7 h-7" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-indigo-600 transition-colors">
                        Livechat Reworder
                    </h2>
                    <p className="text-gray-500 mb-8 leading-relaxed">
                        Rewrite ticket updates and livechat responses for technical clarity and tone.
                    </p>
                    <div className="flex items-center text-sm font-bold text-indigo-600">
                        Launch Tool <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                </Link>

                {/* Tool 2 Card */}
                <Link
                    href="/review-checker"
                    className="group block p-8 bg-white rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] hover:border-emerald-100 transition-all duration-300"
                >
                    <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 mb-8 group-hover:scale-110 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-300">
                        <FileCheck className="w-7 h-7" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-emerald-600 transition-colors">
                        Import Checker
                    </h2>
                    <p className="text-gray-500 mb-8 leading-relaxed">
                        Validate review CSVs against sources to prevent fraud and import errors.
                    </p>
                    <div className="flex items-center text-sm font-bold text-emerald-600">
                        Launch Tool <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                </Link>

                {/* Tool 3 Card: NEW Objection Handler */}
                <Link
                    href="/objection-handler"
                    className="group block p-8 bg-white rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] hover:border-amber-100 transition-all duration-300"
                >
                    <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 mb-8 group-hover:scale-110 group-hover:bg-amber-600 group-hover:text-white transition-all duration-300">
                        <MessageSquareWarning className="w-7 h-7" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-amber-600 transition-colors">
                        Objection Handler
                    </h2>
                    <p className="text-gray-500 mb-8 leading-relaxed">
                        Analyze Intercom transcripts to draft perfect rebuttals for customer success.
                    </p>
                    <div className="flex items-center text-sm font-bold text-amber-600">
                        Launch Tool <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                </Link>
            </div>

            <div className="mt-20 text-center">
                <div className="inline-flex items-center gap-3 px-6 py-3 bg-gray-50/50 rounded-full border border-gray-100 text-xs font-semibold text-gray-500">
                    <Shield className="w-4 h-4" />
                    <span>REVIEWS.io Internal Access • End-to-End Encryption</span>
                </div>
            </div>
        </div>
    )
}

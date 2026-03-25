"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, ChevronRight, Settings } from "lucide-react"
import { cn } from "@/lib/utils"

export function NavBar() {
    const pathname = usePathname()
    const isHome = pathname === "/"

    const getBreadcrumbs = () => {
        if (pathname === "/reworder") return "Livechat Reworder"
        if (pathname === "/review-checker") return "Review Import Checker"
        return ""
    }

    const currentPage = getBreadcrumbs()

    return (
        <nav className="border-b border-gray-200 bg-white sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center overflow-hidden">
                        <Link
                            href="/"
                            className={cn(
                                "flex items-center gap-2 text-sm font-medium transition-colors hover:text-gray-900",
                                isHome ? "text-gray-900" : "text-gray-500"
                            )}
                        >
                            <Home className="w-4 h-4" />
                            <span>Dashboard</span>
                        </Link>

                        {!isHome && (
                            <>
                                <ChevronRight className="w-4 h-4 text-gray-400 mx-2 flex-shrink-0" />
                                <span className="text-sm font-medium text-gray-900 truncate">
                                    {currentPage}
                                </span>
                            </>
                        )}
                    </div>

                    <div className="flex items-center">
                        <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                            <Settings className="w-5 h-5" />
                            <span className="sr-only">Settings</span>
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    )
}

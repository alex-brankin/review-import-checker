import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
    title: "Review Verification App",
    description: "Validate e-commerce reviews by cross-referencing CSV uploads with online data",
}

import { NavBar } from "@/components/layout/NavBar"

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode
}>) {
    return (
        <html lang="en">
            <body className="min-h-screen bg-gray-50">
                <NavBar />
                <main className="px-4 sm:px-6 lg:px-8">
                    {children}
                </main>
            </body>
        </html>
    )
}

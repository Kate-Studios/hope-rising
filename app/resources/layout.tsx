import type { ReactNode } from 'react'
import { LandingHeader } from '@/components/landing/header'

export default function ResourcesLayout({ children }: { children: ReactNode }) {
    return (
        <div className="min-h-screen bg-[#0f172a] pt-20">
            <LandingHeader />
            {children}
        </div>
    )
}

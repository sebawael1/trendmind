'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import {
    Monitor,
    Gamepad2,
    Plane,
    Briefcase,
    Dumbbell,
    GraduationCap,
    Tv,
    UtensilsCrossed,
    FlaskConical
} from 'lucide-react'

type Category = {
    id: string
    icon: React.ElementType
}

const categories: Category[] = [
    { id: 'technology', icon: Monitor },
    { id: 'gaming', icon: Gamepad2 },
    { id: 'travel', icon: Plane },
    { id: 'business', icon: Briefcase },
    { id: 'fitness', icon: Dumbbell },
    { id: 'education', icon: GraduationCap },
    { id: 'entertainment', icon: Tv },
    { id: 'food', icon: UtensilsCrossed },
    { id: 'science', icon: FlaskConical }
]

export default function InterestSelector() {
    const t = useTranslations('Interests')

    const [selected, setSelected] = useState<string[]>([])

    const toggleCategory = (id: string) => {
        if (selected.includes(id)) {
            setSelected(selected.filter(item => item !== id))
            return
        }

        if (selected.length >= 5) return

        setSelected([...selected, id])
    }

    const canContinue =
        selected.length >= 3 && selected.length <= 5

    return (
        <div className="mx-auto w-full max-w-xl rounded-3xl border border-neutral-200/50 dark:border-neutral-800/50 
            bg-white/70 dark:bg-neutral-900/70 backdrop-blur-xl p-8 shadow-2xl 
            transition-all duration-300 mt-10">

            {/* Decorative Gradients */}
            <div className="absolute -top-24 -left-24 h-48 w-48 rounded-full bg-purple-500/20 blur-3xl" />
            <div className="absolute -top-24 -right-24 h-48 w-48 rounded-full bg-indigo-500/20 blur-3xl" />
            <div className="absolute -bottom-24 -left-24 h-48 w-48 rounded-full bg-violet-500/10 blur-3xl" />
            <div className="absolute -bottom-24 -right-24 h-48 w-48 rounded-full bg-fuchsia-500/10 blur-3xl" />

            <div className="relative z-10">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-extrabold tracking-tight 
                        bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-800 
                        dark:from-purple-300 dark:via-indigo-300 dark:to-white 
                        bg-clip-text text-transparent">
                        {t('title')}
                    </h2>

                    <p className="mt-2 text-sm font-medium text-neutral-600 dark:text-neutral-400">
                        {t('subtitle')}
                    </p>
                </div>

                <div className="grid grid-cols-3 gap-4">
                    {categories.map(category => {
                        const Icon = category.icon
                        const active = selected.includes(category.id)

                        return (
                            <button
                                key={category.id}
                                onClick={() => toggleCategory(category.id)}
                                className={`
                                    relative flex flex-col items-center justify-center rounded-2xl border-2
                                    p-6 transition-all duration-300
                                    hover:-translate-y-1 hover:scale-105
                                    ${active
                                        ? 'border-violet-500 bg-gradient-to-br from-violet-500/20 to-indigo-500/10 shadow-lg shadow-violet-500/30 dark:shadow-violet-500/40'
                                        : 'border-neutral-200/50 dark:border-neutral-700/50 bg-white/50 dark:bg-neutral-800/50 hover:border-violet-400 dark:hover:border-violet-400 hover:bg-white/80 dark:hover:bg-neutral-700/80'
                                    }
                                `}
                            >
                                <div
                                    className={`
                                        mb-3 rounded-xl p-4 transition-all duration-300
                                        ${active
                                            ? 'bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-lg shadow-violet-500/30'
                                            : 'bg-gradient-to-br from-neutral-100 to-neutral-200 dark:from-neutral-700 dark:to-neutral-600 text-violet-500 dark:text-violet-400'
                                        }
                                    `}
                                >
                                    <Icon size={28} strokeWidth={2.5} />
                                </div>

                                <span className={`text-sm font-bold text-center
                                    ${active
                                        ? 'text-violet-700 dark:text-violet-300'
                                        : 'text-neutral-700 dark:text-neutral-300'
                                    }
                                `}>
                                    {t(category.id)}
                                </span>

                                {active && (
                                    <div className="absolute -top-1 -right-1 h-5 w-5 rounded-full 
                                        bg-gradient-to-br from-violet-500 to-indigo-600 
                                        shadow-lg shadow-violet-500/30 
                                        flex items-center justify-center">
                                        <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                        </svg>
                                    </div>
                                )}
                            </button>
                        )
                    })}
                </div>

                <div className="mt-6 text-center">
                    <div className="flex items-center justify-center gap-2 mb-4">
                        <div className="h-1.5 flex-1 max-w-20 rounded-full bg-neutral-200 dark:bg-neutral-700">
                            <div
                                className="h-1.5 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 transition-all duration-500"
                                style={{ width: `${(selected.length / 5) * 100}%` }}
                            />
                        </div>
                        <p className="text-sm font-bold text-neutral-600 dark:text-neutral-400 min-w-[40px]">
                            {selected.length}/5
                        </p>
                    </div>

                    <button
                        disabled={!canContinue}
                        className={`
                            mt-2 w-full rounded-xl py-3.5 font-bold text-white
                            transition-all duration-300
                            ${canContinue
                                ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-600 hover:from-purple-700 hover:via-indigo-700 hover:to-violet-700 shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 hover:scale-[1.02] active:scale-[0.98]'
                                : 'bg-neutral-300 dark:bg-neutral-700 cursor-not-allowed opacity-50'
                            }
                        `}
                    >
                        {canContinue ? t('next') : `${3 - selected.length} more ${selected.length === 0 ? 'categories' : 'category'} needed`}
                    </button>

                    {selected.length > 0 && selected.length < 3 && (
                        <p className="mt-2 text-xs font-medium text-amber-500 dark:text-amber-400">
                            Select {3 - selected.length} more {3 - selected.length === 1 ? 'category' : 'categories'}
                        </p>
                    )}
                </div>
            </div>
        </div>
    )
}
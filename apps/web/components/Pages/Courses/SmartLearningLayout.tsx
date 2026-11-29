'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { getUriWithOrg } from '@services/config/config'
import { Check, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { useTranslation } from 'react-i18next'

interface SmartLearningLayoutProps {
  course: any
  currentActivityUuid?: string
  orgslug: string
  children: React.ReactNode
  rightProgressTracker?: React.ReactNode
  trailData?: any
  fullWidth?: boolean
}

export default function SmartLearningLayout({
  course,
  currentActivityUuid,
  orgslug,
  children,
  rightProgressTracker,
  trailData,
  fullWidth = false,
}: SmartLearningLayoutProps) {
  const { t } = useTranslation()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  useEffect(() => {
    if (!isSidebarOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSidebarOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isSidebarOpen])

  const cleanActivityUuid = (uuid: string) => uuid?.replace('activity_', '')
  const currentCleanActivityUuid = currentActivityUuid
    ? cleanActivityUuid(currentActivityUuid)
    : ''

  return (
    <div className="flex flex-1 min-h-0 w-full bg-[#f8fafc]">
      {/* Left Sidebar - Curriculum */}
      <aside
        className={`fixed inset-y-0 left-0 z-[60] w-[85vw] max-w-80 transform border-r border-gray-200 bg-white shadow-xl transition-transform duration-300 ease-in-out lg:static lg:z-auto lg:w-80 lg:max-w-none lg:translate-x-0 lg:shadow-none lg:block ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col">
          {/* Sidebar Header */}
          <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
            <h2 className="text-lg font-bold text-gray-900 line-clamp-1">
              {course?.name}
            </h2>
            <button
              type="button"
              onClick={() => setIsSidebarOpen(false)}
              aria-label="Close curriculum sidebar"
              className="lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
            >
              <PanelLeftClose size={20} />
            </button>
          </div>

          {/* Curriculum List */}
          <div className="flex-1 overflow-y-auto py-4">
            {course?.chapters?.map((chapter: any, chapterIdx: number) => (
              <div key={chapter.chapter_uuid} className="mb-4">
                <div className="px-5 py-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Module {chapterIdx + 1}: {chapter.name}
                  </h3>
                </div>
                <div className="mt-1 space-y-1">
                  {chapter.activities?.map(
                    (activity: any, activityIdx: number) => {
                      const isActive =
                        cleanActivityUuid(activity.activity_uuid) ===
                        currentCleanActivityUuid
                      // Check completion using trailData
                      const run = trailData?.runs?.find(
                        (r: any) =>
                          r.course_uuid === course.course_uuid ||
                          r.course?.course_uuid === course.course_uuid
                      )
                      const isCompleted = run?.steps?.find(
                        (step: any) =>
                          step.activity_uuid === activity.activity_uuid &&
                          step.complete === true
                      )

                      return (
                        <Link
                          key={activity.activity_uuid}
                          href={getUriWithOrg(
                            orgslug,
                            `/course/${course.course_uuid.replace('course_', '')}/activity/${cleanActivityUuid(
                              activity.activity_uuid
                            )}`
                          )}
                          onClick={() => setIsSidebarOpen(false)}
                          className={`group flex items-center gap-3 px-5 py-2.5 text-sm transition-colors ${
                            isActive
                              ? 'bg-blue-50 border-r-4 border-blue-600 text-blue-700 font-semibold'
                              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                          }`}
                        >
                          <div
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              isCompleted
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-600'
                                : isActive
                                  ? 'border-blue-600 text-blue-600'
                                  : 'border-gray-300 text-gray-400 group-hover:border-gray-400'
                            }`}
                          >
                            {isCompleted ? (
                              <Check size={12} />
                            ) : (
                              <span className="text-[10px]">
                                {activityIdx + 1}
                              </span>
                            )}
                          </div>
                          <span className="line-clamp-2 flex-1">
                            {activity.name}
                          </span>
                        </Link>
                      )
                    }
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex min-w-0 flex-1 flex-col min-h-0">
        {/* Mobile Header Toggle */}
        <div className="flex items-center gap-3 border-b border-gray-200 bg-white px-4 py-2 lg:hidden">
          <button
            type="button"
            onClick={() => setIsSidebarOpen((prev) => !prev)}
            aria-expanded={isSidebarOpen}
            aria-label={
              isSidebarOpen
                ? 'Close curriculum sidebar'
                : 'Open curriculum sidebar'
            }
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
          >
            {isSidebarOpen ? (
              <PanelLeftClose size={20} />
            ) : (
              <PanelLeftOpen size={20} />
            )}
          </button>
          <span className="text-sm font-semibold text-gray-900">
            Curriculum
          </span>
        </div>

        {/* Center Column - Dynamic Content */}
        <div className="flex flex-1 xl:flex-row flex-col min-h-0">
          <div
            className={`flex-1 flex flex-col min-h-0 ${fullWidth ? 'overflow-hidden' : 'overflow-y-auto px-4 py-8 sm:px-8 lg:px-12'}`}
          >
            <div
              className={
                fullWidth
                  ? 'w-full h-full flex flex-col flex-1 min-h-0'
                    : rightProgressTracker
                      ? 'w-full xl:mx-auto xl:max-w-3xl'
                      : 'w-full'
              }
            >
              {children}
            </div>
          </div>

          {/* Right Column - Progress Tracker (Desktop only) */}
          {rightProgressTracker && (
            <aside className="hidden w-80 border-l border-gray-200 bg-white px-6 py-8 xl:block">
              <div className="sticky top-8">{rightProgressTracker}</div>
            </aside>
          )}
        </div>
      </main>

      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-[55] bg-gray-900/50 backdrop-blur-sm lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </div>
  )
}

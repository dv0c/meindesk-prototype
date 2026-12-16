"use client"

function segmentProgress(
  currentStep: number,
  totalSteps: number,
  segmentIndex: number,
  segmentCount: number
): number {
  const total = Math.max(1, totalSteps)
  const step = Math.max(1, Math.min(currentStep, total))
  const ratio = step / total
  const seg = 1 / segmentCount
  const segStart = segmentIndex * seg
  return Math.min(1, Math.max(0, (ratio - segStart) / seg)) * 100
}

export function WizardFooter({
  onNext,
  onBack,
  onSkip,
  canSkip = false,
  isFirstStep,
  isLastStep,
  isNextDisabled = false,
  isLoading = false,
  currentStep,
  totalSteps,
  nextLabel,
  backLabel,
  skipLabel,
  submitLabel,
  submittingLabel,
}: {
  onNext: () => void
  onBack: () => void
  onSkip?: () => void
  canSkip?: boolean
  isFirstStep: boolean
  isLastStep: boolean
  isNextDisabled?: boolean
  isLoading?: boolean
  currentStep: number
  totalSteps: number
  nextLabel: string
  backLabel: string
  skipLabel: string
  submitLabel: string
  submittingLabel: string
}) {
  const segmentCount = 3

  return (
    <footer className="fixed inset-x-0 bottom-0 z-50 w-full border-t border-[#E5E3DC]/80 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md">
      <div className="absolute top-0 left-0 z-10 -mt-1.5 flex h-1.5 w-full gap-1 bg-transparent">
        {Array.from({ length: segmentCount }, (_, i) => (
          <div key={i} className="relative flex-1 overflow-hidden rounded-full bg-[#EBEBEB]">
            <div
              className="absolute top-0 left-0 h-full rounded-full bg-[#EA580C] transition-all duration-300 ease-out"
              style={{
                width: `${segmentProgress(currentStep, totalSteps, i, segmentCount)}%`,
              }}
            />
          </div>
        ))}
      </div>

      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-2 px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex min-w-0 flex-1 justify-start">
          {!isFirstStep ? (
            <button
              type="button"
              onClick={onBack}
              disabled={isLoading}
              className="-ml-2 px-2 py-2 text-sm font-medium text-[#53514B] underline-offset-4 hover:underline cursor-pointer disabled:opacity-50"
            >
              {backLabel}
            </button>
          ) : null}
        </div>

        <div className="hidden shrink-0 sm:flex">
          <span className="rounded-full border border-[#E5E3DC] bg-[#F7F7F7] px-3 py-1.5 text-sm font-semibold text-[#717171]">
            {currentStep} / {totalSteps}
          </span>
        </div>

        <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
          {canSkip && onSkip && !isLastStep ? (
            <button
              type="button"
              onClick={onSkip}
              disabled={isLoading}
              className="px-2 py-2 text-sm font-medium text-[#717171] underline-offset-4 hover:underline cursor-pointer"
            >
              {skipLabel}
            </button>
          ) : null}
          <button
            type="button"
            onClick={onNext}
            disabled={isNextDisabled || isLoading}
            className="min-w-[120px] rounded-xl bg-[#121211] hover:bg-[#EA580C] disabled:opacity-50 text-white px-5 py-2.5 text-sm font-semibold shadow-[0_10px_24px_rgba(18,18,17,0.12)] transition-colors cursor-pointer"
          >
            {isLoading ? submittingLabel : isLastStep ? submitLabel : nextLabel}
          </button>
        </div>
      </div>
    </footer>
  )
}

'use client';

import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';

// ---------------------------------------------------------------------------
// WizardFooter
//
// Sticky bottom action bar used across all 6 wizard steps.
// This must stay within the dashboard content pane (right side), not the full
// viewport, so it should not be `position: fixed` with `left/right: 0`.
//
// Layout:  [ Back ]              [ Save as Draft ]  [ Continue ]
// ---------------------------------------------------------------------------

const WuButton = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuButton })),
  { ssr: false }
);

export interface WizardFooterProps {
  /** Route to navigate to when Back is clicked */
  backHref: string;
  /** Override the Back button label (default: 'Back') */
  backLabel?: string;
  /** Called when Continue / primary CTA is clicked */
  onContinue: () => void;
  /** Override the Continue button label (default: 'Continue') */
  continueLabel?: string;
  /** Disables the Continue button */
  continueDisabled?: boolean;
  /**
   * If provided, renders a Save as Draft button.
   * Omit entirely on steps where Save as Draft does not apply (e.g. Review).
   */
  onSaveAsDraft?: () => void;
  /** Disables Save as Draft independently of Continue */
  saveAsDraftDisabled?: boolean;
}

export function WizardFooter({
  backHref,
  backLabel = 'Back',
  onContinue,
  continueLabel = 'Continue',
  continueDisabled = false,
  onSaveAsDraft,
  saveAsDraftDisabled = false,
}: WizardFooterProps) {
  const router = useRouter();

  return (
    <div
      className="sticky bottom-0 z-40 w-full bg-white border-t border-gray-200"
      style={{ boxShadow: '0 -2px 8px rgba(0, 0, 0, 0.06)' }}
    >
      <div className="max-w-[1440px] mx-auto px-8 py-4 flex items-center justify-between">
        {/* Left: Back / Cancel */}
        <WuButton variant="outline" onClick={() => router.push(backHref)}>
          {backLabel}
        </WuButton>

        {/* Right: Save as Draft + Continue */}
        <div className="flex items-center gap-3">
          {onSaveAsDraft && (
            <WuButton
              variant="secondary"
              onClick={onSaveAsDraft}
              disabled={saveAsDraftDisabled}
            >
              Save as Draft
            </WuButton>
          )}
          <WuButton
            variant="primary"
            onClick={onContinue}
            disabled={continueDisabled}
          >
            {continueLabel}
          </WuButton>
        </div>
      </div>
    </div>
  );
}

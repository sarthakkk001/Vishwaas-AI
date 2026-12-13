import React from 'react'
import { CheckCircle2, Clock, HelpCircle, PhoneCall, ShieldCheck } from 'lucide-react'
import { useAccessibility } from '../context/AccessibilityContext'
import { localizeName, localizeRelation } from '../i18n/nameLocalization'
import AccessibleButton from './AccessibleButton'

const RESPONSE_LABELS = {
  confirmed_independently: {
    label: 'Family Member Independently Confirmed',
    badge: 'bg-[#E9F7F1] text-safe border-safe/40',
    Icon: CheckCircle2,
  },
  cannot_confirm: {
    label: 'Family Member Could Not Confirm — Be Cautious',
    badge: 'bg-[#FDECEF] text-danger border-danger/40',
    Icon: HelpCircle,
  },
  call_me_directly: {
    label: 'Family Asked to Speak Directly by Phone',
    badge: 'bg-[#FFF6E5] text-[#8F5906] border-warning/40',
    Icon: PhoneCall,
  },
}

export default function VerificationRequestCard({
  requestItem,
  isFamilyView = false,
  onRespond = null,
  respondingId = null,
}) {
  const { prefs, t } = useAccessibility()
  const respMeta = requestItem.family_response_type
    ? RESPONSE_LABELS[requestItem.family_response_type]
    : null
  const localizedRelation = localizeRelation(requestItem.relationship_label, prefs.language)

  return (
    <article className="hc-card bg-surface border border-borderline rounded-card p-6 shadow-card space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-ink">{requestItem.request_title}</h3>
          <p className="text-base text-muted hc-muted mt-1">
            {isFamilyView ? (
              <>
                From: <strong className="text-ink">{localizeName(requestItem.senior_name, prefs.language)}</strong> ({localizedRelation})
              </>
            ) : (
              <>
                Sent to: <strong className="text-ink">{localizeName(requestItem.family_name, prefs.language)}</strong> ({localizedRelation})
              </>
            )}
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-bold border ${
            requestItem.status === 'responded'
              ? 'bg-softblue text-navy border-navy/20'
              : 'bg-[#FFF6E5] text-[#8F5906] border-warning/40'
          }`}
        >
          {requestItem.status === 'responded' ? <ShieldCheck className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
          {requestItem.status === 'responded' ? t.family.responded : t.family.waitingReply}
        </span>
      </div>

      <div className="bg-canvas rounded-2xl p-4 border border-borderline">
        <p className="text-sm font-semibold text-muted uppercase tracking-wide mb-1">
          Shared Summary (With Consent)
        </p>
        <p className="text-base sm:text-lg text-ink whitespace-pre-wrap">{requestItem.shared_summary}</p>
      </div>

      {respMeta && (
        <div className={`rounded-2xl p-4 border ${respMeta.badge} space-y-1.5`}>
          <div className="flex items-center gap-2 font-bold text-base sm:text-lg">
            <respMeta.Icon className="w-5 h-5 shrink-0" />
            <span>{respMeta.label}</span>
          </div>
          {requestItem.family_notes && (
            <p className="text-base text-ink">Note: {requestItem.family_notes}</p>
          )}
        </div>
      )}

      {isFamilyView && requestItem.status === 'pending' && onRespond && (
        <div className="pt-2 border-t border-borderline space-y-3">
          <p className="text-base font-semibold text-ink">
            Please verify independently (for example, by calling the person directly) before replying:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <AccessibleButton
              variant="safe"
              size="sm"
              disabled={respondingId === requestItem.id}
              onClick={() => onRespond(requestItem.id, 'confirmed_independently')}
            >
              I Can Independently Confirm
            </AccessibleButton>
            <AccessibleButton
              variant="danger"
              size="sm"
              disabled={respondingId === requestItem.id}
              onClick={() => onRespond(requestItem.id, 'cannot_confirm')}
            >
              I Cannot Confirm This
            </AccessibleButton>
            <AccessibleButton
              variant="outline"
              size="sm"
              disabled={respondingId === requestItem.id}
              onClick={() => onRespond(requestItem.id, 'call_me_directly')}
            >
              Please Contact Me Directly
            </AccessibleButton>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
        <span>
          Requested: {requestItem.created_at ? new Date(requestItem.created_at).toLocaleString() : 'Recently'}
        </span>
        {requestItem.responded_at && (
          <span>Responded: {new Date(requestItem.responded_at).toLocaleString()}</span>
        )}
      </div>
    </article>
  )
}

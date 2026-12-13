import React, { useEffect, useState } from 'react'
import { CheckCircle2, Info, Send, Trash2, UserPlus, Users } from 'lucide-react'
import AccessibleButton from '../components/AccessibleButton'
import AppShell from '../components/AppShell'
import ConfirmationDialog from '../components/ConfirmationDialog'
import VerificationRequestCard from '../components/VerificationRequestCard'
import { useAccessibility } from '../context/AccessibilityContext'
import { useToast } from '../context/ToastContext'
import { localizeName, localizeRelation } from '../i18n/nameLocalization'
import { api, extractErrorMessage } from '../services/api'

export default function FamilyCirclePage() {
  const { prefs, t } = useAccessibility()
  const { showToast } = useToast()

  const [contacts, setContacts] = useState([])
  const [invitations, setInvitations] = useState([])
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)

  const [inviteeName, setInviteeName] = useState('')
  const [inviteeEmail, setInviteeEmail] = useState('')
  const [relationshipLabel, setRelationshipLabel] = useState('Daughter')
  const [inviting, setInviting] = useState(false)

  const [selectedContactId, setSelectedContactId] = useState('')
  const [requestTitle, setRequestTitle] = useState('')
  const [sharedSummary, setSharedSummary] = useState('')
  const [consentConfirmed, setConsentConfirmed] = useState(true)
  const [sendingReq, setSendingReq] = useState(false)

  const [removeTarget, setRemoveTarget] = useState(null)

  const loadAll = async () => {
    try {
      const [cRes, iRes, rRes] = await Promise.all([
        api.get('/family/contacts'),
        api.get('/family/invitations'),
        api.get('/family/verification-requests'),
      ])
      const cList = cRes.data?.data?.contacts || []
      setContacts(cList)
      if (!selectedContactId && cList[0]) setSelectedContactId(cList[0].id)
      setInvitations(iRes.data?.data?.invitations || [])
      setRequests(rRes.data?.data?.verification_requests || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  const handleInvite = async (e) => {
    e.preventDefault()
    setInviting(true)
    try {
      await api.post('/family/invitations', {
        invitee_name: inviteeName,
        invitee_email: inviteeEmail,
        relationship_label: relationshipLabel,
      })
      showToast(`${inviteeName} ✓`, 'success')
      setInviteeName('')
      setInviteeEmail('')
      loadAll()
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not send invitation.'), 'error')
    } finally {
      setInviting(false)
    }
  }

  const handleSendVerification = async (e) => {
    e.preventDefault()
    setSendingReq(true)
    try {
      await api.post('/family/verification-requests', {
        trusted_contact_id: selectedContactId,
        request_title: requestTitle || t.family.askTitle,
        shared_summary: sharedSummary,
        consent_confirmed: consentConfirmed,
      })
      showToast('✓', 'success')
      setRequestTitle('')
      setSharedSummary('')
      loadAll()
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not send verification request.'), 'error')
    } finally {
      setSendingReq(false)
    }
  }

  const handleToggleConsent = async (contact) => {
    try {
      await api.patch(`/family/contacts/${contact.id}/consent`, {
        consent_share_summary: !contact.consent_share_summary,
      })
      loadAll()
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not update consent.'), 'error')
    }
  }

  const handleConfirmRemove = async () => {
    if (!removeTarget) return
    try {
      await api.delete(`/family/contacts/${removeTarget.id}`)
      setRemoveTarget(null)
      loadAll()
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not remove contact.'), 'error')
    }
  }

  return (
    <AppShell pageTitle={t.family.title}>
      <div className="space-y-8">
        <section className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-softblue text-forest font-bold text-sm">
            <Users className="w-4 h-4 text-safe" />
            {t.family.badge}
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-forest">{t.family.title}</h1>
          <p className="text-lg sm:text-xl text-muted hc-muted">{t.family.subtitle}</p>
        </section>

        <div className="rounded-2xl bg-softblue border border-borderline p-4 flex items-start gap-3 text-base text-ink">
          <Info className="w-5 h-5 text-forest shrink-0 mt-0.5" />
          <span>{t.family.privacyNote}</span>
        </div>

        <section className="hc-card bg-surface border border-borderline rounded-card p-6 sm:p-8 shadow-card space-y-4">
          <h2 className="text-2xl font-bold text-forest">{t.family.askTitle}</h2>
          {contacts.length > 0 && (
            <form onSubmit={handleSendVerification} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="fc-contact" className="block text-base font-bold text-ink mb-1.5">
                    {t.family.contactLabel}
                  </label>
                  <select
                    id="fc-contact"
                    value={selectedContactId}
                    onChange={(e) => setSelectedContactId(e.target.value)}
                    className="w-full min-h-[52px] rounded-xl border-2 border-borderline px-4 text-lg"
                  >
                    {contacts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {localizeName(c.contact_name, prefs.language)} ({localizeRelation(c.relationship_label, prefs.language)})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="fc-title" className="block text-base font-bold text-ink mb-1.5">
                    {t.family.subjectLabel}
                  </label>
                  <input
                    id="fc-title"
                    type="text"
                    value={requestTitle}
                    onChange={(e) => setRequestTitle(e.target.value)}
                    placeholder="₹25,000"
                    className="w-full min-h-[52px] rounded-xl border-2 border-borderline px-4 text-lg"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="fc-summary" className="block text-base font-bold text-ink mb-1.5">
                  {t.family.summaryLabel}
                </label>
                <textarea
                  id="fc-summary"
                  rows={3}
                  required
                  value={sharedSummary}
                  onChange={(e) => setSharedSummary(e.target.value)}
                  className="w-full rounded-xl border-2 border-borderline p-4 text-lg"
                />
              </div>

              <label className="flex items-start gap-3 text-base text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentConfirmed}
                  onChange={(e) => setConsentConfirmed(e.target.checked)}
                  className="w-5 h-5 mt-1"
                />
                <span>{t.family.consentLabel}</span>
              </label>

              <AccessibleButton type="submit" variant="primary" icon={Send} disabled={sendingReq || !consentConfirmed}>
                {t.family.sendBtn}
              </AccessibleButton>
            </form>
          )}
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="hc-card bg-surface border border-borderline rounded-card p-6 shadow-card space-y-4">
            <h2 className="text-2xl font-bold text-forest">{t.family.connectedTitle}</h2>
            {loading ? (
              <p className="text-muted">{t.common.loading}</p>
            ) : (
              <ul className="space-y-3">
                {contacts.map((c) => (
                  <li key={c.id} className="rounded-2xl border border-borderline bg-canvas p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-lg font-bold text-ink">{localizeName(c.contact_name, prefs.language)}</p>
                        <p className="text-base text-muted">
                          {localizeRelation(c.relationship_label, prefs.language)} • {c.partner_email}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#E9F9EE] text-safe text-sm font-bold">
                        <CheckCircle2 className="w-4 h-4" />
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-borderline">
                      <label className="flex items-center gap-2 text-sm font-semibold text-ink cursor-pointer">
                        <input
                          type="checkbox"
                          checked={c.consent_share_summary}
                          onChange={() => handleToggleConsent(c)}
                          className="w-4 h-4"
                        />
                        <span>{t.family.allowSharing}</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setRemoveTarget(c)}
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-danger hover:underline min-h-[36px]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="hc-card bg-surface border border-borderline rounded-card p-6 shadow-card space-y-4">
            <h2 className="text-2xl font-bold text-forest">{t.family.inviteTitle}</h2>
            <form onSubmit={handleInvite} className="space-y-4">
              <div>
                <label htmlFor="inv-name" className="block text-base font-bold text-ink mb-1">
                  {t.family.inviteName}
                </label>
                <input
                  id="inv-name"
                  type="text"
                  required
                  value={inviteeName}
                  onChange={(e) => setInviteeName(e.target.value)}
                  className="w-full min-h-[50px] rounded-xl border-2 border-borderline px-4 text-lg"
                />
              </div>
              <div>
                <label htmlFor="inv-email" className="block text-base font-bold text-ink mb-1">
                  {t.family.inviteEmail}
                </label>
                <input
                  id="inv-email"
                  type="email"
                  required
                  value={inviteeEmail}
                  onChange={(e) => setInviteeEmail(e.target.value)}
                  className="w-full min-h-[50px] rounded-xl border-2 border-borderline px-4 text-lg"
                />
              </div>
              <div>
                <label htmlFor="inv-rel" className="block text-base font-bold text-ink mb-1">
                  {t.family.inviteRel}
                </label>
                <input
                  id="inv-rel"
                  type="text"
                  required
                  value={relationshipLabel}
                  onChange={(e) => setRelationshipLabel(e.target.value)}
                  className="w-full min-h-[50px] rounded-xl border-2 border-borderline px-4 text-lg"
                />
              </div>
              <AccessibleButton type="submit" variant="primary" icon={UserPlus} disabled={inviting}>
                {t.family.inviteBtn}
              </AccessibleButton>
            </form>

            {invitations.length > 0 && (
              <div className="pt-4 border-t border-borderline space-y-2">
                <h3 className="font-bold text-base text-forest">{t.family.sentInvites}</h3>
                {invitations.map((inv) => (
                  <div key={inv.id} className="flex items-center justify-between text-sm bg-canvas p-3 rounded-xl border border-borderline">
                    <span>
                      <strong>{localizeName(inv.invitee_name, prefs.language)}</strong> ({localizeRelation(inv.relationship_label, prefs.language)})
                    </span>
                    <span className="font-bold uppercase text-forest">{inv.status}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-forest">{t.family.requestsHistory}</h2>
          {requests.length === 0 ? (
            <div className="hc-card bg-surface border border-borderline rounded-card p-6 text-base text-muted">
              {t.family.noRequests}
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((req) => (
                <VerificationRequestCard key={req.id} requestItem={req} />
              ))}
            </div>
          )}
        </section>
      </div>

      <ConfirmationDialog
        open={Boolean(removeTarget)}
        title={localizeName(removeTarget?.contact_name || '', prefs.language)}
        message={localizeRelation(removeTarget?.relationship_label || '', prefs.language)}
        confirmLabel="OK"
        cancelLabel={t.common.cancel}
        variant="danger"
        onConfirm={handleConfirmRemove}
        onCancel={() => setRemoveTarget(null)}
      />
    </AppShell>
  )
}

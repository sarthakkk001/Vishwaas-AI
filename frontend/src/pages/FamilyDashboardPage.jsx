import React, { useEffect, useState } from 'react'
import { Check, Info, UserCheck, X } from 'lucide-react'
import AccessibleButton from '../components/AccessibleButton'
import AppShell from '../components/AppShell'
import VerificationRequestCard from '../components/VerificationRequestCard'
import { useAccessibility } from '../context/AccessibilityContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { localizeName, localizeRelation } from '../i18n/nameLocalization'
import { api, extractErrorMessage } from '../services/api'

export default function FamilyDashboardPage() {
  const { user } = useAuth()
  const { prefs, updatePreferences } = useAccessibility()
  const { showToast } = useToast()

  const [requests, setRequests] = useState([])
  const [invitations, setInvitations] = useState([])
  const [contacts, setContacts] = useState([])
  const [notesMap, setNotesMap] = useState({})
  const [respondingId, setRespondingId] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadData = async () => {
    try {
      const [rRes, iRes, cRes] = await Promise.all([
        api.get('/family/verification-requests'),
        api.get('/family/invitations'),
        api.get('/family/contacts'),
      ])
      setRequests(rRes.data?.data?.verification_requests || [])
      setInvitations(iRes.data?.data?.invitations || [])
      setContacts(cRes.data?.data?.contacts || [])
    } catch {
      // handled gracefully
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleRespondInvitation = async (invitationId, decision) => {
    try {
      await api.post(`/family/invitations/${invitationId}/respond`, { decision })
      showToast(`Invitation ${decision}ed.`, 'success')
      loadData()
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not respond to invitation.'), 'error')
    }
  }

  const handleRespondVerification = async (requestId, responseType) => {
    setRespondingId(requestId)
    try {
      await api.post(`/family/verification-requests/${requestId}/respond`, {
        response_type: responseType,
        family_notes: notesMap[requestId] || '',
      })
      showToast('Your verification guidance has been sent.', 'success')
      loadData()
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not send response.'), 'error')
    } finally {
      setRespondingId(null)
    }
  }

  const pendingInvites = invitations.filter((i) => i.status === 'pending')

  return (
    <AppShell pageTitle="Family Verification Dashboard">
      <div className="space-y-8">
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-softblue text-navy font-bold text-sm mb-2">
              <UserCheck className="w-4 h-4 text-teal" />
              Caregiver & Trusted Contact Workspace
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-navy">Welcome, {localizeName(user?.full_name, prefs.language)}</h1>
            <p className="text-lg text-muted">
              Review verification requests shared with your consent and help your loved ones decide calmly.
            </p>
          </div>

          <div className="hc-card bg-surface border border-borderline rounded-2xl p-4 flex items-center gap-3 shrink-0">
            <input
              id="fam-avail-toggle"
              type="checkbox"
              checked={prefs.available_for_verification}
              onChange={(e) => {
                updatePreferences({ available_for_verification: e.target.checked })
                showToast('Availability preference updated.', 'info')
              }}
              className="w-5 h-5"
            />
            <label htmlFor="fam-avail-toggle" className="font-bold text-base text-ink cursor-pointer">
              Available for Verification Requests
            </label>
          </div>
        </section>

        <div className="rounded-2xl bg-softblue/70 border border-borderline p-4 flex items-start gap-3 text-base text-ink">
          <Info className="w-5 h-5 text-navy shrink-0 mt-0.5" />
          <span>
            You only view information explicitly shared with the senior citizen&apos;s consent. Always verify requests independently (such as calling the relative on a known number) before confirming.
          </span>
        </div>

        {/* Pending Invitations */}
        {pendingInvites.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-navy">Pending Family Invitations</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingInvites.map((inv) => (
                <div key={inv.id} className="hc-card bg-surface border border-borderline rounded-card p-5 shadow-card space-y-3">
                  <p className="text-lg font-bold text-ink">
                    {localizeName(inv.senior_name, prefs.language)} invited you ({localizeRelation(inv.relationship_label, prefs.language)})
                  </p>
                  <p className="text-base text-muted">Code: {inv.invitation_code}</p>
                  <div className="flex gap-3">
                    <AccessibleButton
                      variant="safe"
                      size="sm"
                      icon={Check}
                      onClick={() => handleRespondInvitation(inv.id, 'accept')}
                    >
                      Accept
                    </AccessibleButton>
                    <AccessibleButton
                      variant="outline"
                      size="sm"
                      icon={X}
                      onClick={() => handleRespondInvitation(inv.id, 'decline')}
                    >
                      Decline
                    </AccessibleButton>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Verification Requests */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-navy">Verification Requests from Connected Seniors</h2>
          {loading ? (
            <p className="text-muted text-lg">Loading requests...</p>
          ) : requests.length === 0 ? (
            <div className="hc-card bg-surface border border-borderline rounded-card p-6 text-lg text-muted">
              No verification requests received yet. Connected seniors ({contacts.length}) can send requests here anytime.
            </div>
          ) : (
            <div className="space-y-5">
              {requests.map((req) => (
                <div key={req.id} className="space-y-2">
                  {req.status === 'pending' && (
                    <div className="bg-surface border border-borderline rounded-2xl p-4">
                      <label htmlFor={`note-${req.id}`} className="block text-sm font-bold text-ink mb-1">
                        Optional note for {localizeName(req.senior_name, prefs.language)} (e.g., &ldquo;I called {localizeName('Rohan', prefs.language)} directly—he did NOT ask for money&rdquo;)
                      </label>
                      <input
                        id={`note-${req.id}`}
                        type="text"
                        value={notesMap[req.id] || ''}
                        onChange={(e) => setNotesMap((m) => ({ ...m, [req.id]: e.target.value }))}
                        placeholder="Add helpful context..."
                        className="w-full min-h-[46px] rounded-xl border border-borderline px-3.5 text-base"
                      />
                    </div>
                  )}
                  <VerificationRequestCard
                    requestItem={req}
                    isFamilyView
                    onRespond={handleRespondVerification}
                    respondingId={respondingId}
                  />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  )
}

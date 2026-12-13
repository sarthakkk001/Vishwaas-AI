import React from 'react'
import { Bell, Check } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAccessibility } from '../context/AccessibilityContext'
import { localizeNotificationText } from '../i18n/nameLocalization'

export default function NotificationPanel({ notifications = [], onMarkRead, onMarkAllRead, onClose }) {
  const navigate = useNavigate()
  const { prefs, t } = useAccessibility()

  return (
    <div
      role="region"
      aria-label={t.common.notifications}
      className="hc-card bg-surface border border-borderline rounded-card shadow-elevated w-full sm:w-96 max-h-[75vh] overflow-y-auto p-4 space-y-3"
    >
      <div className="flex items-center justify-between border-b border-borderline pb-3">
        <div className="flex items-center gap-2 font-bold text-lg text-ink">
          <Bell className="w-5 h-5 text-forest" />
          <span>{t.common.notifications}</span>
        </div>
        {notifications.some((n) => !n.is_read) && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="text-sm font-bold text-forest hover:underline min-h-[36px] px-2"
          >
            {t.common.markAllRead}
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <p className="text-base text-muted py-6 text-center">{t.common.noNotifications}</p>
      ) : (
        <ul className="space-y-2.5">
          {notifications.map((note) => (
            <li
              key={note.id}
              className={`rounded-2xl p-3.5 border ${
                note.is_read ? 'bg-white border-borderline' : 'bg-softblue border-forest/25'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="font-bold text-base text-ink">{localizeNotificationText(note.title, prefs.language)}</p>
                {!note.is_read && (
                  <button
                    type="button"
                    onClick={() => onMarkRead(note.id)}
                    aria-label="Mark read"
                    className="p-1.5 rounded-lg text-forest hover:bg-white"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                )}
              </div>
              <p className="text-sm text-muted mt-1">{localizeNotificationText(note.message, prefs.language)}</p>
              {note.action_url && (
                <button
                  type="button"
                  onClick={() => {
                    onMarkRead(note.id)
                    if (onClose) onClose()
                    navigate(note.action_url)
                  }}
                  className="mt-2 text-sm font-bold text-forest hover:underline"
                >
                  {t.common.open} →
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

import React, { useRef } from 'react'
import { FileCheck2, Upload } from 'lucide-react'

export default function UploadComponent({
  accept,
  selectedFile,
  onFileSelect,
  label,
  hint,
  id = 'vishwaas-upload',
}) {
  const inputRef = useRef(null)

  const handleChange = (e) => {
    const file = e.target.files?.[0]
    if (file) onFileSelect(file)
  }

  return (
    <div className="space-y-3">
      <label htmlFor={id} className="block text-lg font-semibold text-ink">
        {label}
      </label>
      <div
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            inputRef.current?.click()
          }
        }}
        role="button"
        tabIndex={0}
        className="border-2 border-dashed border-navy/35 hover:border-teal bg-softblue/40 rounded-card p-8 text-center cursor-pointer transition-colors"
      >
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={accept}
          onChange={handleChange}
          className="sr-only"
        />
        <div className="flex flex-col items-center gap-3">
          {selectedFile ? (
            <>
              <FileCheck2 className="w-12 h-12 text-safe" />
              <p className="text-lg font-bold text-ink">{selectedFile.name}</p>
              <p className="text-sm text-muted">
                {(selectedFile.size / 1024).toFixed(1)} KB — Tap to choose a different file
              </p>
            </>
          ) : (
            <>
              <Upload className="w-12 h-12 text-navy" />
              <p className="text-lg font-semibold text-navy">Tap here to choose a file</p>
              <p className="text-base text-muted">{hint}</p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

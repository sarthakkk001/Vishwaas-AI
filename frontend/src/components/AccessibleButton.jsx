import React from 'react'

const VARIANTS = {
  primary: 'bg-pine text-white hover:bg-[#0c1c36] border border-pine shadow-sm',
  lime: 'bg-mint text-pine hover:bg-limehover border border-mint shadow-sm font-extrabold',
  amber: 'bg-goldaccent text-pine hover:bg-[#fde68a] border border-[#f5d061] shadow-sm font-bold',
  teal: 'bg-teal text-white hover:bg-[#075985] border border-teal shadow-sm',
  safe: 'bg-safe text-white hover:bg-[#0d5e57] border border-safe shadow-sm',
  danger: 'bg-danger text-white hover:bg-[#a62929] border border-danger shadow-sm',
  outline: 'bg-white text-pine border-2 border-pine/25 hover:border-pine hover:bg-softblue',
  soft: 'bg-softblue text-pine border border-borderline hover:bg-[#dce9f7]',
}

export default function AccessibleButton({
  children,
  variant = 'primary',
  size = 'lg',
  fullWidth = false,
  className = '',
  icon: Icon = null,
  disabled = false,
  type = 'button',
  ...props
}) {
  const sizeClass =
    size === 'sm'
      ? 'min-h-[44px] px-4 py-2 text-base rounded-xl'
      : 'min-h-[54px] px-6 py-3 text-lg rounded-btn'

  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2.5 font-bold transition-all cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${sizeClass} ${
        VARIANTS[variant] || VARIANTS.primary
      } ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {Icon && <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />}
      <span>{children}</span>
    </button>
  )
}

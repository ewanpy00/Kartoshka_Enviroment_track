import { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import './Select.css'

/**
 * Accessible listbox replacing a native <select>.
 *
 * A native select's popup is drawn by the OS and cannot be styled, so it looks
 * unbranded next to the rest of the UI. This keeps DOM focus on the trigger and
 * points aria-activedescendant at the highlighted option, which is the simpler
 * of the two ARIA listbox patterns and avoids moving focus into the popup.
 *
 * Supports: Up/Down, Home/End, Enter/Space to open or commit, Escape to cancel,
 * click-outside to dismiss.
 */
export default function Select({ value, onChange, options, label, id }) {
  const generatedId = useId()
  const baseId = id || generatedId

  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, options.findIndex((o) => o.value === value))
  )

  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const listRef = useRef(null)

  const selected = options.find((o) => o.value === value)

  // Dismiss on outside click or focus leaving the widget entirely.
  useEffect(() => {
    if (!open) return
    const onPointerDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [open])

  // Keep the highlighted option scrolled into view while arrowing through.
  useEffect(() => {
    if (!open) return
    const node = listRef.current?.children[activeIndex]
    node?.scrollIntoView({ block: 'nearest' })
  }, [open, activeIndex])

  const openAt = (index) => {
    setActiveIndex(index)
    setOpen(true)
  }

  const commit = (index) => {
    const option = options[index]
    if (option) onChange(option.value)
    setOpen(false)
    triggerRef.current?.focus()
  }

  const handleKeyDown = (e) => {
    const currentIndex = Math.max(0, options.findIndex((o) => o.value === value))

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        if (!open) openAt(currentIndex)
        else setActiveIndex((i) => Math.min(i + 1, options.length - 1))
        break
      case 'ArrowUp':
        e.preventDefault()
        if (!open) openAt(currentIndex)
        else setActiveIndex((i) => Math.max(i - 1, 0))
        break
      case 'Home':
        if (open) {
          e.preventDefault()
          setActiveIndex(0)
        }
        break
      case 'End':
        if (open) {
          e.preventDefault()
          setActiveIndex(options.length - 1)
        }
        break
      case 'Enter':
      case ' ':
        e.preventDefault()
        if (open) commit(activeIndex)
        else openAt(currentIndex)
        break
      case 'Escape':
        if (open) {
          e.preventDefault()
          setOpen(false)
        }
        break
      case 'Tab':
        setOpen(false)
        break
      default:
        break
    }
  }

  return (
    <div className="ui-select" ref={rootRef}>
      <button
        type="button"
        ref={triggerRef}
        id={baseId}
        className="ui-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        aria-activedescendant={open ? `${baseId}-opt-${activeIndex}` : undefined}
        onClick={() =>
          open
            ? setOpen(false)
            : openAt(Math.max(0, options.findIndex((o) => o.value === value)))
        }
        onKeyDown={handleKeyDown}
      >
        <span className="ui-select-value">{selected?.label ?? ''}</span>
        <ChevronDown
          size={16}
          strokeWidth={2.5}
          className={`ui-select-chevron ${open ? 'is-open' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul className="ui-select-menu" role="listbox" ref={listRef} tabIndex={-1}>
          {options.map((option, index) => {
            const isSelected = option.value === value
            return (
              <li
                key={option.value}
                id={`${baseId}-opt-${index}`}
                role="option"
                aria-selected={isSelected}
                className={`ui-select-option ${
                  index === activeIndex ? 'is-active' : ''
                } ${isSelected ? 'is-selected' : ''}`}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => commit(index)}
              >
                <span className="ui-select-option-label">
                  <span className="ui-select-option-text">{option.label}</span>
                  {option.hint && (
                    <span className="ui-select-option-hint">{option.hint}</span>
                  )}
                </span>
                {isSelected && <Check size={15} strokeWidth={3} aria-hidden="true" />}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

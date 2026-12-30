import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

export function CopyButton({
  label,
  text,
  filled,
  onCopied,
}: {
  label: string
  text: string
  filled: boolean
  onCopied: () => void
}) {
  const [result, setResult] = useState<'ready' | 'copied' | 'failed'>('ready')

  useEffect(() => {
    if (result !== 'copied') return
    const timer = window.setTimeout(() => setResult('ready'), 2000)
    return () => window.clearTimeout(timer)
  }, [result])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      setResult('failed')
      return
    }
    setResult('copied')
    onCopied()
  }

  return (
    <>
      {/* A fixed width, so that "Copied" does not move the row. */}
      <Button size="sm" variant={filled ? 'default' : 'outline'} className="w-36" onClick={copy}>
        {result === 'copied' ? 'Copied' : label}
      </Button>
      <span role="status" className="sr-only">
        {result === 'copied' ? 'Copied' : ''}
      </span>
      {result === 'failed' && (
        <span role="alert" className="order-last w-full text-sm text-destructive">
          Could not copy. Select the message.
        </span>
      )}
    </>
  )
}

import { FlowShell, StepTitle } from '@/components/layout/FlowShell'
import { useShow } from '@/lib/show'

/** The whole page of a link to a cancelled recording. It has no steps and no way back. */
export function ClosedLink({ title, onSecretTap }: { title: string; onSecretTap: () => void }) {
  const { hostFirst } = useShow()
  return (
    <FlowShell navTitle={title} steps={[]} onSecretTap={onSecretTap}>
      <div className="flex flex-col gap-2">
        <StepTitle>This recording is cancelled.</StepTitle>
        <p>You do not need to do anything. {hostFirst} can tell you more.</p>
      </div>
    </FlowShell>
  )
}

import { Slider as SliderPrimitive } from '@base-ui/react/slider'
import { cn } from 'cn'

type SliderProps = Omit<SliderPrimitive.Root.Props<number>, 'children'> & {
  label: string
  valueText?: (value: number) => string
}

export function Slider({ className, label, valueText, ...props }: SliderProps) {
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      className={cn('w-full', className)}
      thumbAlignment="edge"
      {...props}
    >
      <SliderPrimitive.Control className="flex h-11 w-full touch-none items-center select-none">
        <SliderPrimitive.Track className="relative h-1 grow rounded-full bg-border">
          <SliderPrimitive.Indicator className="h-full rounded-full bg-primary" />
          <SliderPrimitive.Thumb
            aria-label={label}
            getAriaValueText={valueText && ((_, value) => valueText(value))}
            className="size-4 rounded-full bg-primary has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
          />
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

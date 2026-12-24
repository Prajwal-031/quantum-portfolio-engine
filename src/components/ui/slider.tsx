import * as SliderPrimitive from "@radix-ui/react-slider";

type SliderProps = {
  value: number;
  min: number;
  max: number;
  step: number;
  label: string;
  onValueChange: (value: number) => void;
};

export function Slider({ value, min, max, step, label, onValueChange }: SliderProps) {
  return (
    <SliderPrimitive.Root
      className="relative flex h-11 w-full touch-none items-center select-none"
      min={min}
      max={max}
      step={step}
      value={[value]}
      onValueChange={(next) => onValueChange(next[0] ?? value)}
      aria-label={label}
    >
      <SliderPrimitive.Track className="relative h-1.5 w-full grow rounded-full bg-muted">
        <SliderPrimitive.Range className="absolute h-full rounded-full bg-primary" />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb className="block size-5 rounded-full border border-border bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" />
    </SliderPrimitive.Root>
  );
}

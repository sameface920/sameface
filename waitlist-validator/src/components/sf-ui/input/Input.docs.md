# Input Primitive (`@/components/sf-ui/input`)

Accessible, interactive, themeable text input supporting multiple types, password toggling, clear action, slots, and `FormField` integration.

## Features
- **Sizes**: `sm` (32px), `md` (40px), `lg` (48px).
- **Types**: `text`, `email`, `password`, `search`, `url`, `tel`, `number`.
- **Password Reveal**: Accessible toggle with `aria-pressed`, caret position retention, and zero DOM value exposure.
- **Clear Button**: Appears when input is non-empty; resets value and returns focus.
- **Autofill Safe**: Styled against browser `-webkit-autofill` yellow flash using semantic theme surface colors.
- **Number Input Protection**: Spinners hidden, scroll wheel value alteration disabled.
- **Character Counter**: Throttled polite live region (`aria-live="polite"`).
- **Form Integration**: Integrates directly with native forms and `react-hook-form` (`register` & `Controller`).

---

## Props Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Height and padding dimension |
| `invalid` | `boolean` | `false` | Sets `aria-invalid` and danger border |
| `startAdornment` | `ReactNode` | — | Decorative prefix slot (icons, prefixes) |
| `endAdornment` | `ReactNode` | — | Suffix slot (units, secondary action) |
| `clearable` | `boolean` | `false` | Shows clear button when input has text |
| `onClear` | `() => void` | — | Callback fired when cleared |
| `showCount` | `boolean` | `false` | Renders character count against `maxLength` |
| `maxLength` | `number` | — | Native maximum character limit |

---

## Form Integration Example
```tsx
import { FormField, FormLabel, FormDescription, FormErrorMessage } from "@/components/sf-ui/form";
import { Input } from "@/components/sf-ui/input";

<FormField required invalid={Boolean(errors.email)}>
  <FormLabel>Work Email</FormLabel>
  <Input
    type="email"
    placeholder="you@company.com"
    {...register("email")}
  />
  <FormDescription>We will never share your email.</FormDescription>
  <FormErrorMessage>{errors.email?.message}</FormErrorMessage>
</FormField>
```

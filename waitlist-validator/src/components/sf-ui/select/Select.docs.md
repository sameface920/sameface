# Select Primitive (`@/components/sf-ui/select`)

Enterprise-grade, accessible Select primitive built on Radix UI Select with portal confinement within `#sf-portal-root` and an optional styled `native` fallback for mobile.

## Features
- **Radix UI Under the Hood**: Collision-aware popper positioning, full keyboard navigation (Arrows, Home, End, typeahead), scroll buttons, and check indicators.
- **Portal Confinement**: Portals cleanly inside `#sf-portal-root` to ensure all `--sf-*` tokens apply.
- **Native Option (`native: boolean`)**: Switches to a styled native `<select>` recommended on small mobile viewports for OS-native pickers and zero bundle overhead.
- **States**: Placeholder, empty state ("No options"), loading skeleton, grouped options, and item descriptions.
- **Form Integration**: Works seamlessly with `FormField` and `react-hook-form`.

---

## Props Reference

| Prop | Type | Default | Description |
|---|---|---|---|
| `options` | `(SelectOption \| SelectGroupOption)[]` | — | Array of options or option groups |
| `value` | `string` | — | Controlled active value |
| `defaultValue` | `string` | — | Uncontrolled default value |
| `onValueChange` | `(val: string) => void` | — | Callback fired when selection changes |
| `placeholder` | `string` | — | Label shown when no value is selected |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Height dimension matching `Input` |
| `native` | `boolean` | `false` | Renders styled `<select>` element |
| `loading` | `boolean` | `false` | Shows spinner and locks interaction |
| `emptyText` | `string` | `'No options found'` | Message shown when `options` is empty |

---

## When to Use Custom vs Native Select
- **Use Custom Select**: On desktop viewports, when items have icons, descriptions, or custom grouping, or when matching complex branded select popups.
- **Use Native Select (`native={true}`)**: On mobile devices or when lists exceed several hundred options, leveraging mobile operating system native selection wheels (iOS picker, Android drawer).

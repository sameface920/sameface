# Tabs Primitive (`@/components/sf-ui/tabs`)

Accessible tab navigation built on Radix Tabs with roving tabindex keyboard navigation, underline and pill visual variants, count badge slots, and URL search param synchronization.

## Features
- **Variants**: `underline` (classic tab bar with indicator), `pill` (segmented button group style).
- **Sizes**: `sm` (32px), `md` (40px), `lg` (48px).
- **Orientations**: `horizontal` (standard), `vertical` (sidebar style).
- **Keyboard Navigation**: ArrowLeft/ArrowRight (or Up/Down), Home, End with automatic or manual activation.
- **RTL-Ready**: Respects Radix DirectionProvider for RTL directional arrows.
- **URL Synchronization**: Built-in `useTabsSearchParam(key, default, allowed)` hook allows shareable, deep-linkable active tab states without hydration mismatch.

---

## Props Reference

### `Tabs`
| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'underline' \| 'pill'` | `'underline'` | Visual design variant |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Height and text sizing |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Layout direction |
| `value` | `string` | — | Controlled active tab value |
| `defaultValue` | `string` | — | Default active tab value |
| `onValueChange` | `(val: string) => void` | — | Fired when active tab changes |

### `TabsTrigger`
| Prop | Type | Description |
|---|---|---|
| `value` | `string` (Required) | Unique identifier for tab item |
| `icon` | `ReactNode` | Optional prefix icon |
| `badge` | `string \| number` | Optional count badge indicator |
| `disabled` | `boolean` | Disables tab selection |

---

## URL Sync Example
```tsx
const [activeTab, setActiveTab] = useTabsSearchParam("tab", "overview", ["overview", "scenes", "export"]);

<Tabs value={activeTab} onValueChange={setActiveTab}>
  <TabsList>
    <TabsTrigger value="overview">Overview</TabsTrigger>
    <TabsTrigger value="scenes" badge={4}>Scenes</TabsTrigger>
    <TabsTrigger value="export">Export</TabsTrigger>
  </TabsList>
  <TabsContent value="overview">Overview content...</TabsContent>
  <TabsContent value="scenes">Scenes list...</TabsContent>
  <TabsContent value="export">Export options...</TabsContent>
</Tabs>
```

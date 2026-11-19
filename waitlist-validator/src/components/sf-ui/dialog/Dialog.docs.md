# Dialog Primitive (`@/components/sf-ui/dialog`)

Enterprise-grade modal and alert dialog built on Radix UI Dialog with strict theme scoping, responsive mobile bottom-sheet styling, accessibility focus trapping, and an imperative `useConfirm()` promise helper.

## Features
- **Sizes**: `sm` (400px), `md` (540px), `lg` (720px), plus automatic bottom-sheet transformation on mobile screens (<640px) with safe-area padding.
- **Accessible Title**: Required header title.
- **Scroll Lock & Restoration**: Locks body scroll while compensating scrollbar width to prevent page shift.
- **Focus Management**: Focus trap inside dialog; returns focus to trigger upon dismissal; allows custom initial focus (`initialFocusRef`).
- **Mutation Guard (`preventClose`)**: Disables Escape and outside-click dismissal during pending async operations.
- **AlertDialog & `useConfirm()`**: Special role="alertdialog" confirmation dialogs with initial focus on Cancel button and promise-based confirmation.

---

## Props Reference

### `Dialog`
| Prop | Type | Default | Description |
|---|---|---|---|
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Max width boundary |
| `mobileSheet` | `boolean` | `true` | Transforms into bottom sheet on mobile screens |
| `preventClose` | `boolean` | `false` | Blocks outside-click and escape dismissal |
| `open` | `boolean` | — | Controlled visibility state |
| `onOpenChange` | `(open: boolean) => void` | — | Callback when open state changes |

### `AlertDialog`
| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `string` (Required) | — | Confirmation prompt heading |
| `description` | `string` | — | Supporting explanatory copy |
| `tone` | `'danger' \| 'primary'` | `'danger'` | Confirm button tone |
| `loading` | `boolean` | `false` | Async processing state on Confirm button |
| `onConfirm` | `() => void \| Promise<void>` | — | Primary action callback |
| `onCancel` | `() => void` | — | Dismiss callback |

---

## Imperative Confirmation Example
```tsx
const confirm = useConfirm();

async function handleDeleteAccount() {
  const confirmed = await confirm({
    title: "Delete project?",
    description: "This action cannot be undone. All rendering assets will be lost.",
    confirmLabel: "Delete Forever",
    tone: "danger",
  });

  if (confirmed) {
    await api.deleteProject(id);
  }
}
```

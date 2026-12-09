# Names

1. **A name never restates its folder,** neither as the whole name nor as a prefix.
   - `orders/orders.ts`, `storage/storageService.ts` and `notifier/notifierEmail/` are all wrong.
   - If the name you reach for is the folder's, the code is the folder's own module: its index.
   - **Exception:** a component's own folder holds its parts, and the component's file keeps its export's name,
     as @inkjs/ui does with `text-input/text-input.tsx`. Rule 2 wins there.
   - A component with no parts beside it needs no folder of its own: `BookingCalendar.tsx`, not
     `BookingCalendar/index.tsx`.
2. **Only components and hooks are named after their export:** `PascalCase.tsx`, `useX.ts`. This applies to UI
   code only.
3. **Every other module is named for what it holds, in plain words.**
   - `status.ts`, not `getStatus.ts`. `window.ts`, not `parseWindow.ts`.
   - Noun compounds are fine (`queueState.ts`).
4. **A name never repeats a level already in its path.** Inside `billing/`, the invoice report is
   `invoice-report.ts`, not `billingInvoiceReport.ts`.

**Before you commit a name,** say the full path aloud. If a word repeats, or the module reads like a function it
exports, rename it.

**Index and internals:** importing a folder's internals directly is fine until a second consumer makes their shape
a contract worth hiding behind the index.

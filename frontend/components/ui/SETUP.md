# shadcn/ui Setup Guide

To initialize shadcn/ui in the `frontend` directory, run the following command:

```bash
npx shadcn@latest init
```

### Required Components
After initialization, install the following components used across the platform:

```bash
npx shadcn@latest add button card badge input select alert dialog separator scroll-area tabs skeleton
```

### Additional Icons
We use `lucide-react` for all icons:

```bash
npm install lucide-react
```

### Design Tokens
Ensure your `tailwind.config.ts` matches the "Intelligent Void" design theme:
- Primary: `#6200EE` (Vibrant Purple)
- Secondary: `#40e56c` (Emerald Green)
- Background: `#131313` (Deep Dark)

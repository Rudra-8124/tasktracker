# TaskFlow Frontend (Vite + React + Tailwind)

A premium, highly animated, and responsive SaaS Task Tracker frontend application. It is inspired by modern clean designs like **Linear**, **Notion**, and the **Apple Minimalist UI**.

---

## Tech Stack & Core Packages

* **Bundler & Framework**: [Vite](https://vite.dev/) + [React](https://react.dev/)
* **Styling**: [TailwindCSS v3](https://tailwindcss.com/) (Class-based Dark Mode + custom color tokens)
* **Animation**: [Framer Motion](https://www.framer.com/motion/) (Smooth transitions, layout shifts, and slide-in overlays)
* **Forms & Validation**: [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/) (Client-side field validators mirroring the database rules)
* **HTTP Client**: [Axios](https://axios-http.com/) (Central client configured with simulated headers interceptors)
* **Icons**: [Lucide Icons](https://lucide.dev/) (Clean SVG line icons)
* **Toasts**: [React Hot Toast](https://react-hot-toast.com/) (Visual status feedback alerts)
* **Dates**: [Date-fns](https://date-fns.org/) (Relative date formats like "Today", "Tomorrow", "Yesterday")

---

## Directory Architecture

The frontend follows a modern, modular design:

```text
frontend/
├── src/
│   ├── assets/          # Project assets
│   ├── components/      # Reusable and page components
│   │   ├── Dashboard.jsx    # Master page container coordinating state and search/filters
│   │   ├── Sidebar.jsx      # Navigation sidebar, theme toggles, and user scopes
│   │   ├── StatsCards.jsx   # Metrics reporting grid panel
│   │   ├── TaskCard.jsx     # Individual task items displaying details and actions
│   │   ├── TaskModal.jsx    # Modal dialog for creating and editing tasks
│   │   ├── DeleteModal.jsx  # Confirmation modal before deletions
│   │   ├── TaskSkeleton.jsx # Pulse skeleton loading cards
│   │   └── EmptyState.jsx   # Boxed state warning indicating no matching tasks
│   ├── context/         # React state managers
│   │   ├── TaskContext.jsx  # Main state for CRUD API integrations and stats
│   │   └── ThemeContext.jsx # Handles class-based dark mode
│   ├── services/        # Central API layers
│   │   ├── api.js           # Base Axios client with request interceptors
│   │   └── taskService.js   # Endpoints mapping tasks CRUD requests
│   ├── utils/           # Helper libraries
│   │   └── helpers.js       # Formats dates and priority/status tag color maps
│   ├── App.jsx          # Providers wiring and base layouts
│   ├── index.css        # Tailwind initialization style sheet
│   └── main.jsx         # React application entrypoint bootstrap
├── index.html           # Document template hosting linked typography
├── tailwind.config.js   # Tailwinds color extends and dark mode config
├── vite.config.js       # React-Vite compiler rules
└── package.json         # Scripts and package manifests
```

---

## Getting Started

### Prerequisites
* [Node.js](https://nodejs.org/) (v18+ recommended)
* A running instance of the [Task Tracker Backend](file:///D:/tasktracker/tasktracker/backend)

### Running the Application

1. **Navigate to the frontend**
   ```bash
   cd frontend
   ```

2. **Start the Development Server**
   ```bash
   npm run dev
   ```
   The application will be accessible at [http://localhost:5173](http://localhost:5173) (or the next available port).

---

## Key Features

1. **User Scope Switcher**: The active profile dropdown in the [Sidebar](file:///D:/tasktracker/tasktracker/frontend/src/components/Sidebar.jsx) allows swapping between three mock developers. Swapping updates `localStorage` and automatically filters the dashboard content based on task ownership.
2. **Text-Search & Filters**: Users can run full-text searches on task titles, filter by status/priority, and sort by Newest, Oldest, Priority, or Due Date.
3. **Optimized Layout Animation**: Handled via Framer Motion's `<AnimatePresence>` to create smooth additions, updates, and fade-outs.
4. **Zod Validator Forms**: Form components are fully guarded against errors (e.g. title lengths or past due dates) with real-time UI messaging.

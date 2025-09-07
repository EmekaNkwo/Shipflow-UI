# ShipFlow UI

ShipFlow UI is a modern, responsive web application for managing and tracking deliveries. It provides a comprehensive dashboard for monitoring unassigned orders, real-time event streams, and driver assignments.

![Screenshot](public/images/home.png)
![Screenshot](public/images/chat.png)

## Features

- **Orders Management**: View, search, and paginate through all orders.
- **Real-time Dashboard**: Live feed of system events using Server-Sent Events (SSE).
- **Driver Tracking**: (Placeholder for future driver tracking functionality).
- **Chat System**: Real-time chat for communication between parties.
- **Create Orders**: A modal-based form to create new delivery orders.
- **Responsive Design**: Fully responsive layout for desktop and mobile devices.
- **Client-side Search & Pagination**: Fast and efficient filtering of orders on the frontend.
- **Modern UI**: Built with Next.js, TypeScript, and Tailwind CSS for a great user experience.

## Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (React)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) with [shadcn/ui](https://ui.shadcn.com/)
- **State Management**: [React Query](https://tanstack.com/query/latest) for data fetching and caching.
- **Real-time**: Server-Sent Events (SSE) for live data streams.
- **Forms**: Standard React state management for forms.
- **Linting/Formatting**: ESLint and Prettier.

## Getting Started

### Prerequisites

- Node.js (v18.x or later)
- pnpm (or npm/yarn)

### Installation

1. **Clone the repository:**

   ```bash
   git clone https://github.com/your-username/shipflow-ui.git
   cd shipflow-ui
   ```

2. **Install dependencies:**

   ```bash
   pnpm install
   ```

3. **Set up environment variables:**
   Create a `.env.local` file in the root of the project and add the following:

   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3001
   ```

   Replace the URL with your actual backend API endpoint.

4. **Run the development server:**

   ```bash
   pnpm dev
   ```

   The application will be available at [http://localhost:3000](http://localhost:3000).

## Project Structure

```
/shipflow-ui
├── public/             # Static assets
├── src/
│   ├── app/            # Next.js App Router pages and layouts
│   ├── components/     # Reusable UI components
│   ├── hooks/          # Custom React hooks
│   ├── lib/            # Library files (API, utils, etc.)
│   └── models/         # TypeScript types and interfaces
├── .gitignore
├── next.config.ts
├── package.json
├── pnpm-lock.yaml
├── postcss.config.mjs
├── README.md
└── tsconfig.json
```

## Available Scripts

- `pnpm dev`: Starts the development server.
- `pnpm build`: Builds the application for production.
- `pnpm start`: Starts a production server.
- `pnpm lint`: Lints the codebase.

## API Integration

The application expects a backend API with the following endpoints:

- `GET /orders`: Fetches all orders.
- `POST /orders`: Creates a new order.
- `GET /orders/unassigned`: Fetches unassigned orders.
- `GET /events`: Server-Sent Events stream.

Make sure your backend is running and accessible at the URL specified in your `.env.local` file.

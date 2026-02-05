# Chemical Equipment Parameter Visualizer - Frontend

A modern React application built with Next.js for visualizing and analyzing chemical equipment parameters.

## Features

- **Dashboard**: Interactive dashboard with equipment statistics and visualizations
- **Authentication**: Secure login and registration system
- **API Integration**: Full integration with the backend API
- **Responsive Design**: Mobile-first design with Tailwind CSS
- **TypeScript**: Full TypeScript support for type safety
- **Modern UI**: Beautiful UI with Framer Motion animations

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **HTTP Client**: Axios
- **State Management**: React hooks

## Getting Started

### Prerequisites

- Node.js 18+ 
- Backend API server running on `http://localhost:8000`

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy environment variables:
   ```bash
   cp .env.local.example .env.local
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
NEXT_PUBLIC_APP_NAME=Chemical Equipment Parameter Visualizer
NEXT_PUBLIC_APP_VERSION=1.0.0
```

## API Integration

The frontend integrates with the following API endpoints:

- Authentication (`/api/token/`, `/api/register/`)
- Datasets (`/api/datasets/`)
- Dashboard (`/api/dashboard-data/{id}/`)
- PDF generation (`/api/datasets/{id}/generate_pdf/`)
- Data filtering (`/api/filter-data/{dataset_id}/`)
- Data comparison (`/api/compare/`)

## Project Structure

```
src/
├── app/                 # Next.js app directory
├── components/          # React components
│   ├── layout/         # Layout components (Header, etc.)
│   ├── pages/          # Page components
│   └── ui/             # Reusable UI components
├── services/           # API services
├── types/              # TypeScript type definitions
└── lib/               # Utility functions
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Pages

- **Login/Register** - User authentication
- **Dashboard** - Main dashboard with statistics and charts
- **Datasets** - Dataset management (coming soon)
- **Upload** - Data upload interface (coming soon)
- **Settings** - Application settings (coming soon)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run the linter: `npm run lint`
5. Submit a pull request

## License

This project is licensed under the MIT License.
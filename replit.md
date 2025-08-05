# SOC Rotation Dashboard

## Overview

This is a React-based SOC (Security Operations Center) rotation dashboard application built for BeyondID. The application manages and displays employee work rotations, provides weather information, cybersecurity news feeds, and includes administrative functions for user management. The system handles different rotation patterns based on time periods (standard 4-week rotations vs. remote period 3-week rotations) and integrates with external APIs for weather and news data.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React 18** with TypeScript for the client-side application
- **Vite** as the build tool and development server with hot module replacement
- **Tailwind CSS** with shadcn/ui components for styling and UI components
- **Wouter** for client-side routing instead of React Router
- **Framer Motion** for animations and transitions
- **TanStack Query** for server state management and API caching
- **Moment.js** for date/time manipulation and rotation calculations

### Backend Architecture
- **Express.js** server with TypeScript
- **JWT-based authentication** with bcrypt for password hashing
- **RESTful API design** with centralized error handling
- **Middleware-based request logging** and authentication verification
- **In-memory storage** for development (with interface for future database integration)

### Data Storage Solutions
- **Drizzle ORM** configured for PostgreSQL with migration support
- **Neon Database** serverless PostgreSQL for production
- **In-memory storage class** for development and testing
- **Database schema** includes users, rotations, and holidays tables with proper relationships

### Authentication and Authorization
- **JWT tokens** stored in localStorage for session management
- **Role-based access control** with admin privileges for user management
- **Protected routes** with automatic redirection to login for unauthenticated users
- **Token verification middleware** on all protected API endpoints

### External Service Integrations
- **Weather API integration** for 7-day forecasts with automatic refresh intervals
- **Cybersecurity news feeds** for real-time security news updates
- **Company holiday management** with configurable holiday definitions
- **Rotation calculation service** that handles different rotation patterns based on date ranges

### Design Patterns
- **Component composition** with reusable UI components from shadcn/ui
- **Custom hooks** for authentication, rotation logic, and data fetching
- **Context providers** for global state management (auth, toast notifications)
- **Service layer pattern** for business logic (RotationService, AuthService)
- **Repository pattern** with storage interface for data access abstraction

### Key Features
- **Dynamic rotation display** with role cards showing current week assignments
- **Calendar view** with visual rotation schedule and holiday indicators
- **Admin panel** for user management (CRUD operations)
- **Responsive design** with mobile-first approach
- **Real-time updates** for weather and news with configurable refresh intervals
- **Fullscreen support** and dark theme optimized for SOC environments

## External Dependencies

### Core Framework Dependencies
- **React 18** - Frontend framework with hooks and modern features
- **Express.js** - Backend web framework for Node.js
- **TypeScript** - Type safety for both frontend and backend
- **Vite** - Build tool and development server with HMR

### Database and ORM
- **Drizzle ORM** - Type-safe ORM for database operations
- **@neondatabase/serverless** - Serverless PostgreSQL database driver
- **PostgreSQL** - Primary database (configured but may be added later)

### UI and Styling
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Component library built on Radix UI primitives
- **Framer Motion** - Animation library for React
- **Radix UI** - Unstyled, accessible UI primitives

### State Management and Data Fetching
- **TanStack Query** - Server state management and caching
- **React Hook Form** - Form state management with validation
- **Zod** - Schema validation for API requests and responses

### Authentication and Security
- **jsonwebtoken** - JWT token generation and verification
- **bcrypt** - Password hashing and verification
- **Crypto (Node.js)** - UUID generation for database IDs

### Date and Time
- **Moment.js** - Date manipulation and formatting for rotation calculations

### Development and Build Tools
- **ESBuild** - Fast bundler for production builds
- **PostCSS** - CSS processing with Tailwind
- **tsx** - TypeScript execution for development server

### External APIs (Future Integration)
- **Weather API** - For location-based weather forecasts
- **Cybersecurity News API** - For real-time security news feeds
- **Replit Integration** - Development environment specific tooling
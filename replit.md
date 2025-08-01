# Overview

This is an online exam platform built with Vue.js and Express.js that allows administrators, teachers, and students to manage and take exams. The system features role-based access control with three user types: admins (who can manage everything), teachers (who can create and manage exams), and students (who can take published exams). The platform includes exam creation with multiple-choice questions, session management, and result tracking capabilities.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: Vue 3 with TypeScript for type safety and modern reactive programming
- **State Management**: Pinia for centralized application state with separate stores for authentication and exam management
- **UI Components**: PrimeVue component library provides consistent, feature-rich UI elements
- **Styling**: Tailwind CSS for utility-first styling with custom color schemes for primary, secondary, success, and warning states
- **Routing**: Vue Router handles navigation with role-based route protection and automatic dashboard redirection based on user roles
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture
- **Framework**: Express.js server providing RESTful API endpoints
- **Session Management**: Express-session with PostgreSQL session storage capability (connect-pg-simple) for persistent user sessions
- **Authentication**: Session-based authentication with role-based access control middleware
- **Data Storage**: In-memory storage system using JavaScript Maps for rapid prototyping (designed to be easily replaceable with database)
- **API Structure**: Modular route organization with separate files for auth, exam, and user endpoints
- **Security**: CORS configuration, role-based middleware, and session security settings

## Data Architecture
- **Storage Pattern**: Repository pattern with centralized storage module that can be easily swapped for database implementation
- **Data Models**: Well-defined TypeScript interfaces for User, Exam, Question, and ExamResult entities
- **User Roles**: Three-tier role system (admin, teacher, student) with hierarchical permissions
- **Exam Lifecycle**: Draft → Published → Completed status flow for exam management

## Authentication & Authorization
- **Session-Based Auth**: Uses Express sessions with secure cookie configuration
- **Role-Based Access Control**: Middleware functions for authentication and role verification
- **Route Protection**: Frontend route guards and backend middleware ensure proper access control
- **Permission System**: Granular permissions based on user roles and resource ownership

# External Dependencies

## Core Framework Dependencies
- **Vue 3**: Main frontend framework with Composition API
- **Express 5**: Backend web framework for API endpoints
- **TypeScript**: Type safety across the entire application

## UI and Styling
- **PrimeVue**: Complete UI component library with themes and icons
- **PrimeIcons**: Icon set for consistent visual elements
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **PostCSS & Autoprefixer**: CSS processing and browser compatibility

## State and Routing
- **Pinia**: Modern state management for Vue applications
- **Vue Router**: Client-side routing with navigation guards

## Backend Services
- **express-session**: Session management middleware
- **connect-pg-simple**: PostgreSQL session store (configured for future database integration)
- **cors**: Cross-origin resource sharing configuration

## Development Tools
- **Vite**: Build tool and development server
- **vue-tsc**: TypeScript checker for Vue components
- **@vitejs/plugin-vue**: Vite plugin for Vue single-file components

## Potential Database Integration
The application is structured to easily integrate with PostgreSQL using the existing session store setup, though currently uses in-memory storage for development purposes.
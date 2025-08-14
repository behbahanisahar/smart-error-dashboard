# 🚀 Smart Error Boundary Dashboard

A comprehensive error monitoring and management system built with React frontend and NestJS backend. This project demonstrates real-world product development experience with an observability mindset and strong frontend/backend integration.

![Dashboard Preview](https://img.shields.io/badge/Status-Production%20Ready-brightgreen)
![React](https://img.shields.io/badge/React-18.2.0-blue)
![NestJS](https://img.shields.io/badge/NestJS-10.0.0-red)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0.4-blue)

## 🎯 What is this Project?

The Smart Error Boundary Dashboard solves a critical problem in modern web applications: **silent crashes and poor user experience when errors occur**. Instead of users seeing blank screens or experiencing crashes without context, this system:

- **Catches errors intelligently** using React Error Boundaries
- **Logs rich context** including user actions, device info, and performance metrics
- **Provides real-time monitoring** through a beautiful admin dashboard
- **Enables proactive debugging** with detailed error analytics
- **Offers role-based access** for different team members

## ✨ Key Features

### 🛡️ Smart Error Boundary
- **Intelligent Error Catching**: Catches JavaScript errors anywhere in the component tree
- **Rich Context Logging**: Records user actions, routes, device info, and performance metrics
- **Graceful Fallbacks**: Shows user-friendly error messages instead of crashes
- **Automatic Recovery**: Attempts to recover from errors when possible

### 📊 Real-time Dashboard
- **Live Error Monitoring**: Real-time updates of error occurrences
- **Performance Analytics**: Core Web Vitals and performance metrics tracking
- **Device & Browser Insights**: Detailed breakdown by device type and browser
- **Trend Analysis**: Error patterns over time with visual charts

### 🔐 Role-Based Access Control
- **Admin**: Full access to all features and system settings
- **Developer**: Error management, assignment, and resolution
- **Viewer**: Read-only access to error logs and analytics

### 🚨 Alert System
- **Configurable Notifications**: Slack, Email, or Webhook integrations
- **Smart Filtering**: Alert based on severity, tags, and frequency
- **Escalation Rules**: Automatic escalation for critical errors

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │    Database     │
│   (React)       │◄──►│   (NestJS)      │◄──►│  (PostgreSQL)   │
│                 │    │                 │    │                 │
│ • Error Boundary│    │ • REST API      │    │ • Error Logs    │
│ • Dashboard     │    │ • Authentication│    │ • Users         │
│ • Real-time UI  │    │ • Role-based    │    │ • Sessions      │
│ • Session Track │    │   Access Control│    │ • Analytics     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🛠️ Technology Stack

### Frontend
- **React 18.2.0** - Modern React with hooks and concurrent features
- **TypeScript 5.0.4** - Type-safe development
- **Tailwind CSS 3.2.7** - Utility-first CSS framework
- **Vite 4.4.0** - Lightning-fast build tool and dev server
- **React Query** - Server state management and caching
- **React Router DOM** - Client-side routing
- **Recharts** - Beautiful data visualization
- **Lucide React** - Modern icon library

### Backend
- **NestJS 10.0.0** - Progressive Node.js framework
- **TypeScript 5.0.4** - Type-safe backend development
- **TypeORM** - Object-Relational Mapping
- **PostgreSQL** - Robust relational database
- **JWT Authentication** - Secure token-based auth
- **Passport.js** - Authentication middleware
- **Swagger/OpenAPI** - Interactive API documentation
- **Class Validator** - Request validation and transformation

### DevOps & Tools
- **Monorepo Structure** - Organized workspace management
- **Concurrently** - Run multiple services simultaneously
- **ESLint & Prettier** - Code quality and formatting
- **Jest** - Testing framework
- **Docker Ready** - Containerization support

## 🚀 Quick Start

### Prerequisites
- **Node.js** >= 18.0.0
- **npm** >= 8.0.0
- **PostgreSQL** >= 13.0 (optional for development)

### 1. Clone and Install
```bash
# Clone the repository
git clone <your-repo-url>
cd smart-error-dashboard

# Install all dependencies
npm run install:all
```

### 2. Environment Setup
```bash
# Copy environment template
cp backend/.env.template backend/.env

# Edit backend/.env with your configuration
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_DATABASE=smart_error_dashboard
JWT_SECRET=your-super-secret-jwt-key
```

### 3. Build Shared Package
```bash
# Build the shared types and utilities
cd shared
npm run build
cd ..
```

### 4. Start Development Servers
```bash
# Start both frontend and backend (recommended)
npm run dev

# Or start them separately:
npm run dev:frontend    # Frontend on http://localhost:3000
npm run dev:backend     # Backend on http://localhost:3001
```

### 5. Access the Application
- **Frontend Dashboard**: http://localhost:3000
- **Backend API**: http://localhost:3001/api
- **API Documentation**: http://localhost:3001/api/docs

## 📖 Usage Guide

### For Developers

#### 1. Integrate Error Boundary
```tsx
import { SmartErrorBoundary } from './components/ErrorBoundary';

function App() {
  return (
    <SmartErrorBoundary>
      <YourApp />
    </SmartErrorBoundary>
  );
}
```

#### 2. Custom Error Fallback
```tsx
import { ErrorFallback } from './components/ErrorFallback';

<SmartErrorBoundary fallback={ErrorFallback}>
  <YourApp />
</SmartErrorBoundary>
```

#### 3. Context Configuration
```tsx
import { ErrorBoundaryProvider } from './contexts/ErrorBoundaryContext';

<ErrorBoundaryProvider>
  <SmartErrorBoundary>
    <YourApp />
  </SmartErrorBoundary>
</ErrorBoundaryProvider>
```

### For Administrators

#### 1. User Management
- Create user accounts with different roles
- Manage permissions and access levels
- Monitor user activity and sessions

#### 2. System Configuration
- Configure error boundary behavior
- Set up alert notifications
- Manage data retention policies

#### 3. Analytics & Reporting
- View error trends and patterns
- Export error data for analysis
- Monitor system performance

### For End Users

#### 1. Error Reporting
- Automatic error detection and logging
- User-friendly error messages
- Option to report additional details

#### 2. Session Recovery
- Automatic session restoration
- Context preservation across errors
- Seamless user experience

## 🔧 Configuration

### Error Boundary Settings
```typescript
// In your ErrorBoundaryContext
const settings = {
  captureUnhandledRejections: true,
  captureConsoleErrors: true,
  logToConsole: false,
  autoRecover: true,
  maxRetries: 3
};
```

### Alert Configuration
```typescript
// Configure different alert types
const alertConfig = {
  slack: {
    webhook: 'your-slack-webhook',
    channel: '#alerts'
  },
  email: {
    smtp: 'smtp.gmail.com',
    recipients: ['team@company.com']
  }
};
```

## 📊 API Endpoints

### Error Logs
- `GET /api/error-logs` - List error logs with filtering
- `POST /api/error-logs` - Create new error log
- `GET /api/error-logs/:id` - Get specific error log
- `PUT /api/error-logs/:id` - Update error log
- `DELETE /api/error-logs/:id` - Delete error log
- `GET /api/error-logs/stats` - Get error statistics

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/refresh` - Refresh JWT token

### Users & Management
- `GET /api/users` - List users
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

## 🧪 Testing

```bash
# Run all tests
npm test

# Frontend tests only
npm run test:frontend

# Backend tests only
npm run test:backend

# Test with coverage
npm run test:cov
```

## 🚀 Deployment

### Frontend Deployment
```bash
# Build for production
npm run build:frontend

# Deploy to Vercel, Netlify, or any static hosting
```

### Backend Deployment
```bash
# Build for production
npm run build:backend

# Deploy to Heroku, AWS, or any Node.js hosting
```

### Docker Deployment
```bash
# Build and run with Docker
docker-compose up -d
```

## 🤝 Contributing

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Write comprehensive tests
- Update documentation
- Follow the existing code style

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **React Team** for the amazing Error Boundary concept
- **NestJS Team** for the robust backend framework
- **Tailwind CSS** for the beautiful utility-first CSS
- **Open Source Community** for the excellent tools and libraries

## 📞 Support

- **Documentation**: [API Docs](http://localhost:3001/api/docs)
- **Issues**: [GitHub Issues](https://github.com/your-username/smart-error-dashboard/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-username/smart-error-dashboard/discussions)

---

**Built with ❤️ for modern web development and error monitoring excellence.**

*Transform your error handling from reactive to proactive with the Smart Error Boundary Dashboard.*

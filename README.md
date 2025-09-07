# Traksys Backend

A comprehensive NestJS backend API for Traksys - Project Management and Resource Tracking System for manufacturing/production environments.

## Features

- **JWT Authentication** with role-based access control
- **MongoDB Integration** with Mongoose ODM
- **File Upload** support with Google Drive integration
- **Real-time Communication** via WebSockets
- **API Documentation** with Swagger/OpenAPI
- **Rate Limiting** and security features
- **Comprehensive CRUD Operations** for all entities

## Quick Start

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (v5.0 or higher)
- npm or yarn

### Installation

1. Clone the repository and install dependencies:

```bash
# Install dependencies
npm install

# Or run the install script
./install-deps.sh
```

2. Set up environment variables:

```bash
# Copy the example environment file
cp .env.example .env

# Edit the .env file with your configuration
```

3. Start MongoDB (if running locally):

```bash
# Using MongoDB Community Edition
mongod
```

4. Run the application:

```bash
# Development mode
npm run start:dev

# Production mode
npm run start:prod
```

### Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/traksys

# JWT
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=24h

# Google Drive (for file uploads)
GOOGLE_DRIVE_CLIENT_ID=your-google-client-id
GOOGLE_DRIVE_CLIENT_SECRET=your-google-client-secret
GOOGLE_DRIVE_REFRESH_TOKEN=your-refresh-token
GOOGLE_DRIVE_FOLDER_ID=your-folder-id

# Application
PORT=3000
NODE_ENV=development
```

## API Documentation

Once the application is running, you can access the API documentation at:
- **Swagger UI**: http://localhost:3000/api/docs

## Core Modules

### Authentication & Users
- JWT-based authentication
- Role-based access control (Admin, Manager, Operator, Viewer)
- User profile management

### Customer Management
- CRUD operations for customers
- Customer-project relationships

### Project Management
- Complete project lifecycle management
- Progress tracking
- File attachments support

### Piece Management
- Manufacturing piece tracking
- Material assignments
- Status management

### Task Management
- Task creation and assignment
- Progress tracking
- Resource allocation

### Resource Management
- Personnel and machine management
- Availability tracking
- Skills management

### Material/Stock Management
- Inventory tracking
- Low stock alerts
- Material consumption tracking

### Real-time Features
- WebSocket notifications
- Real-time progress updates
- Alert system

## Database Schema

The application uses MongoDB with the following main collections:

- `users` - User accounts and authentication
- `customers` - Customer information
- `projects` - Project data and metadata
- `pieces` - Manufacturing pieces
- `tasks` - Work tasks and assignments
- `resources` - Personnel and machines
- `materials` - Inventory and stock
- `comments` - Task comments
- `notifications` - User notifications
- `alerts` - System alerts

## Security Features

- JWT token authentication
- Password hashing with bcrypt
- Role-based access control
- Input validation
- Rate limiting
- CORS protection

## Development

### Available Scripts

```bash
# Development
npm run start:dev      # Start with hot reload
npm run start:debug    # Start in debug mode

# Building
npm run build          # Build the application
npm run start:prod     # Start production build

# Testing
npm run test           # Run unit tests
npm run test:watch     # Run tests in watch mode
npm run test:cov       # Run tests with coverage
npm run test:e2e       # Run end-to-end tests

# Code Quality
npm run lint           # Lint the code
npm run format         # Format the code
```

### Project Structure

```
src/
├── auth/              # Authentication module
├── users/             # User management
├── customers/         # Customer management
├── projects/          # Project management
├── pieces/            # Piece management
├── tasks/             # Task management
├── resources/         # Resource management
├── materials/         # Material/stock management
├── comments/          # Comment system
├── notifications/     # Notification system
├── alerts/            # Alert system
├── upload/            # File upload handling
├── dashboard/         # Dashboard statistics
├── reports/           # Reporting system
├── websocket/         # WebSocket gateway
├── common/            # Shared utilities
├── schemas/           # Mongoose schemas
├── app.module.ts      # Main application module
└── main.ts            # Application entry point
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

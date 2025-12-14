# ServiceDeskai

A mobile-first application for reporting problems and damaged items in offices using geolocation, machine learning, and modern web technologies.

## Overview

ServiceDeskai is a full-stack application that allows users to report issues, upload media, and track the status of their reports. It features three user roles:

- **Standard User**: Can create reports, upload photos/videos, and track report status
- **Service Desk User**: Can receive tickets, update status, and close them
- **Admin User**: Can create users and offices, view all information and reports

## Features

- ✅ User authentication with JWT
- ✅ Mobile-first responsive design
- ✅ WCAG AA accessibility compliance
- ✅ Profile management with preferences
- ✅ Report submission with geolocation and media
- ✅ Report sharing via email
- ✅ Report history with status tracking
- ✅ Admin panel for user and office management
- ✅ Image recognition using Pollinations.ai
- ✅ Docker containerization

## Technology Stack

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- Multer for file uploads
- Nodemailer for email
- Pollinations.ai for image analysis

### Frontend
- React
- Redux Toolkit
- React Router
- Vite
- Axios

## Project Structure

```
ex00/
├── backend/
│   ├── config/
│   │   ├── database.js
│   │   └── multer.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Report.js
│   │   └── Office.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── profile.js
│   │   ├── reports.js
│   │   ├── admin.js
│   │   └── offices.js
│   ├── services/
│   │   └── imageAnalysis.js
│   ├── uploads/
│   ├── server.js
│   ├── package.json
│   └── Dockerfile
├── frontend/
│   ├── public/
│   │   ├── manifest.json
│   │   └── sw.js
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── store/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## Installation

### Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for local development)
- MongoDB (or use Docker)

### Using Docker (Recommended)

1. Clone the repository:
```bash
git clone <repository-url>
cd ServiceDeskai/ex00
```

2. Create environment file for backend:
```bash
cd backend
cp .env.example .env
# Edit .env with your configuration
```

3. Build and start containers:
```bash
cd ..
docker-compose up --build
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001
- MongoDB: localhost:27017

### Local Development

1. Install backend dependencies:
```bash
cd backend
npm install
```

2. Install frontend dependencies:
```bash
cd ../frontend
npm install
```

3. Start MongoDB (if not using Docker):
```bash
mongod
```

4. Start backend:
```bash
cd backend
npm run dev
```

5. Start frontend:
```bash
cd frontend
npm run dev
```

## Configuration

### Environment Variables

Create a `.env` file in the `backend/` directory:

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/servicedeskai

# JWT
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=7d

# Email Configuration (for sharing reports)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Pollinations.ai API (optional)
POLLINATIONS_API_KEY=your-pollinations-api-key
```

### Frontend Environment

Create a `.env` file in the `frontend/` directory (optional):

```env
VITE_API_URL=http://localhost:3001/api
```

## Usage

### Creating an Account

1. Navigate to the login page
2. Click "Register" to create a new account
3. Select your role (Standard, Service Desk, or Admin)
4. Fill in your information and submit

### Standard User

1. **Create a Report**:
   - Click "Create Report"
   - Fill in title, description, and workstation
   - Allow geolocation access
   - Upload images/videos
   - Add tags
   - Submit

2. **View Reports**:
   - Go to "My Reports"
   - Filter by status (All, Open, Closed)
   - Share reports via email

### Service Desk User

1. **View Dashboard**:
   - See all reports or filter by status
   - View assigned reports

2. **Manage Reports**:
   - Change report status
   - Assign reports to yourself

### Admin User

1. **Manage Users**:
   - Create new users
   - View all users
   - Set user roles

2. **Manage Offices**:
   - Create offices
   - Set office locations

3. **View Statistics**:
   - See report statistics
   - View all reports

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Profile
- `GET /api/profile` - Get user profile
- `PUT /api/profile` - Update user profile

### Reports
- `POST /api/reports` - Create report
- `GET /api/reports` - Get reports (filtered by role)
- `GET /api/reports/:id` - Get specific report
- `PUT /api/reports/:id/status` - Update report status
- `PUT /api/reports/:id/assign` - Assign report
- `POST /api/reports/:id/share` - Share report via email

### Admin
- `POST /api/admin/users` - Create user
- `GET /api/admin/users` - Get all users
- `POST /api/admin/offices` - Create office
- `GET /api/admin/offices` - Get all offices
- `GET /api/admin/reports` - Get all reports with stats

## Docker Commands

```bash
# Build containers
docker-compose build

# Start containers
docker-compose up

# Start in background
docker-compose up -d

# Stop containers
docker-compose down

# View logs
docker-compose logs -f

# Rebuild after changes
docker-compose up --build
```

## Development

### Backend Development

```bash
cd backend
npm run dev  # Uses nodemon for auto-reload
```

### Frontend Development

```bash
cd frontend
npm run dev  # Vite dev server with hot reload
```

## Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## Building for Production

### Backend

```bash
cd backend
npm start
```

### Frontend

```bash
cd frontend
npm run build
# Output in dist/ directory
```

## Features in Detail

### Image Recognition

The app uses Pollinations.ai API to analyze uploaded images and:
- Generate automatic descriptions
- Suggest relevant tags
- Detect damage or issues

### Accessibility

The app meets WCAG AA standards with:
- Proper ARIA labels
- Keyboard navigation
- High contrast ratios
- Focus indicators
- Screen reader support

## Troubleshooting

### MongoDB Connection Issues

- Ensure MongoDB is running
- Check MONGODB_URI in .env
- Verify Docker network if using containers

### File Upload Issues

- Check uploads directory permissions
- Verify multer configuration
- Check file size limits

### Email Not Sending

- Verify email credentials in .env
- Check SMTP settings
- Ensure app password is used (not regular password for Gmail)

## License

This project is part of a Piscine assignment.

## Contributing

This is an educational project. Follow the assignment guidelines.

## Support

For questions, refer to the project documentation or contact your instructor.


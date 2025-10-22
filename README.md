# Human Resource Management System

A comprehensive Human Resource Management System with payroll processing, incident investigation portal, and integrations with Slack and Google services.

## Features

###  Employee Management
- Complete employee profiles with personal and employment information
- Role-based access control (Admin, HR, Manager, Employee)
- Document management and storage
- Employee directory with search and filtering

###  Payroll Management
- Automated payroll calculations with tax deductions
- Support for different pay frequencies (weekly, bi-weekly, monthly)
- Overtime and bonus calculations
- PDF payroll statements generation
- Excel export functionality
- Payroll approval workflow

###  Incident Investigation Portal
- Comprehensive incident reporting system
- Investigation workflow management
- Evidence collection and storage
- Interview scheduling and documentation
- Resolution tracking and reporting
- Confidentiality controls

###  Integrations

#### Slack Integration
- Real-time notifications for incidents and payroll
- Employee Slack account connection
- Automated incident alerts to HR channels
- Payroll processing notifications

#### Google Services Integration
- Google Calendar integration for scheduling
- Google Drive for document storage
- Google Sheets for data export and reporting
- OAuth2 authentication flow

## Technology Stack

### Backend
- **Node.js** with Express.js framework
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **bcryptjs** for password hashing
- **Passport.js** for OAuth strategies
- **PDFKit** for PDF generation
- **ExcelJS** for Excel file creation

### Frontend
- **React 18** with functional components
- **React Router** for navigation
- **React Query** for data fetching
- **Tailwind CSS** for styling
- **Lucide React** for icons
- **React Hook Form** for form handling

### Integrations
- **Slack Web API** for messaging and notifications
- **Google APIs** (Calendar, Drive, Sheets)
- **Socket.io** for real-time updates

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- Git

### 1. Clone the Repository
```bash
git clone https://github.com/shivam54/HR-Dashboard.git
cd HR-Dashboard
```

### 2. Install Dependencies

#### Backend Dependencies
```bash
npm install
```

#### Frontend Dependencies
```bash
cd client
npm install
cd ..
```

### 3. Environment Configuration

Copy the example environment file and configure your settings:

```bash
cp env.example .env
```

Edit `.env` with your configuration:

```env
# Database Configuration
MONGODB_URI=mongodb://localhost:27017/hr_application
DB_NAME=hr_application

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d

# Server Configuration
PORT=5000
NODE_ENV=development

# Slack Integration
SLACK_BOT_TOKEN=xoxb-your-slack-bot-token
SLACK_SIGNING_SECRET=your-slack-signing-secret
SLACK_CLIENT_ID=your-slack-client-id
SLACK_CLIENT_SECRET=your-slack-client-secret

# Google Services Integration
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_REDIRECT_URI=http://localhost:5000/auth/google/callback
GOOGLE_CALENDAR_ID=primary
GOOGLE_DRIVE_FOLDER_ID=your-drive-folder-id

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Security
SESSION_SECRET=your-session-secret-key
CORS_ORIGIN=http://localhost:3000

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads
```

### 4. Database Setup

Start MongoDB service:
```bash
# On macOS with Homebrew
brew services start mongodb-community

# On Ubuntu/Debian
sudo systemctl start mongod

# On Windows
net start MongoDB
```

### 5. Running the Application

#### Development Mode
```bash
# Start backend server
npm run dev

# In another terminal, start frontend
cd client
npm start
```

#### Production Mode
```bash
# Build frontend
npm run build

# Start production server
npm start
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## API Documentation

### Authentication Endpoints

#### POST /api/auth/register
Register a new employee account.

**Request Body:**
```json
{
  "employeeId": "EMP001",
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@company.com",
  "password": "securepassword",
  "position": "Software Engineer",
  "department": "Engineering",
  "baseSalary": 75000,
  "role": "employee"
}
```

#### POST /api/auth/login
Login with email and password.

**Request Body:**
```json
{
  "email": "john.doe@company.com",
  "password": "securepassword"
}
```

### Employee Management

#### GET /api/employees
Get all employees with pagination and filtering.

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `department`: Filter by department
- `status`: Filter by employment status
- `search`: Search by name or email

#### POST /api/employees
Create a new employee record.

#### PUT /api/employees/:id
Update employee information.

### Payroll Management

#### GET /api/payroll
Get payroll records with filtering.

#### POST /api/payroll
Create new payroll record.

#### GET /api/payroll/:id/pdf
Generate PDF payroll statement.

#### GET /api/payroll/export/excel
Export payroll data to Excel.

### Incident Management

#### GET /api/incidents
Get all incidents with filtering.

#### POST /api/incidents
Create new incident report.

#### PUT /api/incidents/:id
Update incident information.

#### POST /api/incidents/:id/assign
Assign incident to investigator.

#### POST /api/incidents/:id/resolve
Resolve incident with outcome.

### Integration Endpoints

#### Slack Integration
- `POST /api/slack/connect` - Connect employee Slack account
- `POST /api/slack/send-message` - Send message to Slack
- `POST /api/slack/notify-incident` - Send incident notification
- `POST /api/slack/notify-payroll` - Send payroll notification

#### Google Services Integration
- `POST /api/google/connect` - Connect Google account
- `POST /api/google/calendar/event` - Create calendar event
- `POST /api/google/drive/upload` - Upload file to Drive
- `POST /api/google/sheets/create` - Create Google Sheet

## Setting Up Integrations

### Slack Integration Setup

1. **Create Slack App:**
   - Go to https://api.slack.com/apps
   - Click "Create New App"
   - Choose "From scratch"
   - Enter app name and select workspace

2. **Configure OAuth & Permissions:**
   - Go to "OAuth & Permissions"
   - Add Bot Token Scopes:
     - `chat:write`
     - `channels:read`
     - `users:read`
     - `conversations:list`
   - Install app to workspace
   - Copy Bot User OAuth Token

3. **Configure Environment Variables:**
   ```env
   SLACK_BOT_TOKEN=xoxb-your-bot-token
   SLACK_SIGNING_SECRET=your-signing-secret
   SLACK_CLIENT_ID=your-client-id
   SLACK_CLIENT_SECRET=your-client-secret
   ```

### Google Services Integration Setup

1. **Create Google Cloud Project:**
   - Go to https://console.cloud.google.com
   - Create new project or select existing
   - Enable APIs: Calendar API, Drive API, Sheets API

2. **Configure OAuth Consent Screen:**
   - Go to "OAuth consent screen"
   - Configure app information
   - Add test users if in testing mode

3. **Create Credentials:**
   - Go to "Credentials"
   - Create OAuth 2.0 Client ID
   - Set authorized redirect URIs
   - Download credentials JSON

4. **Configure Environment Variables:**
   ```env
   GOOGLE_CLIENT_ID=your-client-id
   GOOGLE_CLIENT_SECRET=your-client-secret
   GOOGLE_REDIRECT_URI=http://localhost:5000/auth/google/callback
   ```

## Security Features

- **JWT Authentication** with configurable expiration
- **Password Hashing** using bcrypt with salt rounds
- **Role-based Access Control** (RBAC)
- **Input Validation** using Joi
- **Rate Limiting** to prevent abuse
- **CORS Configuration** for cross-origin requests
- **Helmet.js** for security headers
- **Session Management** with secure cookies

## File Structure

```
HumanResourceApplication/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── contexts/       # React contexts
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   └── App.js
│   └── package.json
├── models/                 # MongoDB models
│   ├── Employee.js
│   ├── Payroll.js
│   └── Incident.js
├── routes/                 # API routes
│   ├── auth.js
│   ├── employees.js
│   ├── payroll.js
│   ├── incidents.js
│   ├── slack.js
│   └── google.js
├── middleware/             # Custom middleware
│   ├── auth.js
│   └── errorHandler.js
├── uploads/               # File uploads directory
├── server.js              # Main server file
├── package.json
└── README.md
```



## Roadmap

- [ ] Mobile application
- [ ] Advanced reporting dashboard
- [ ] Multi-language support
- [ ] Advanced analytics
- [ ] Workflow automation
- [ ] Third-party HR system integrations
- [ ] Advanced security features
- [ ] Performance monitoring
- [ ] Automated testing suite
- [ ] CI/CD pipeline

---


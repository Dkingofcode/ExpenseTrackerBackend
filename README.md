# Expense Tracker API

A production-grade expense tracking REST API built with Node.js, Express, and MongoDB. Track your expenses, set budgets, and gain insights into your spending habits.

## 🚀 Features

- ✅ **User Authentication** - Secure JWT-based authentication
- ✅ **Expense Management** - Create, read, update, and delete expenses
- ✅ **Budget Tracking** - Set and monitor budgets by category
- ✅ **Analytics & Stats** - Comprehensive spending analytics
- ✅ **Category Management** - Organize expenses by category
- ✅ **Payment Methods** - Track different payment methods
- ✅ **Date Range Filtering** - Filter expenses by date range
- ✅ **Trends & Insights** - Monthly trends and top categories
- ✅ **Rate Limiting** - Protection against API abuse
- ✅ **Validation** - Comprehensive input validation
- ✅ **Error Handling** - Robust error handling
- ✅ **Logging** - Winston-based logging system

## 📋 Prerequisites

- Node.js >= 14.x
- MongoDB >= 4.x
- npm or yarn

## 🛠️ Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd expense-tracker-api
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. **Start MongoDB** (if running locally)
```bash
# Using Docker
docker run -d -p 27017:27017 --name mongodb mongo:7

# Or using docker-compose
docker-compose up -d mongodb
```

5. **Start the server**
```bash
# Development
npm run dev

# Production
npm start
```

## ⚙️ Configuration

Create a `.env` file in the root directory:

```env
# Server Configuration
NODE_ENV=development
PORT=3000

# Database
MONGO_URI=mongodb://localhost:27017/expense-tracker

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRE=7d

# CORS Configuration
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=info
```

## 📡 API Endpoints

### Authentication

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "SecurePass123",
  "currency": "USD"
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

#### Get Profile
```http
GET /api/auth/profile
Authorization: Bearer <token>
```

#### Update Profile
```http
PUT /api/auth/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "username": "newusername",
  "currency": "EUR"
}
```

#### Change Password
```http
PUT /api/auth/change-password
Authorization: Bearer <token>
Content-Type: application/json

{
  "currentPassword": "OldPass123",
  "newPassword": "NewPass123"
}
```

### Expenses

#### Create Expense
```http
POST /api/expenses
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 50.99,
  "category": "Food",
  "description": "Grocery shopping",
  "paymentMethod": "Card",
  "date": "2024-01-15"
}
```

#### Get All Expenses
```http
GET /api/expenses?page=1&limit=20&category=Food&startDate=2024-01-01&endDate=2024-01-31
Authorization: Bearer <token>
```

#### Get Single Expense
```http
GET /api/expenses/:id
Authorization: Bearer <token>
```

#### Update Expense
```http
PUT /api/expenses/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 55.00,
  "description": "Updated description"
}
```

#### Delete Expense
```http
DELETE /api/expenses/:id
Authorization: Bearer <token>
```

#### Get Expenses Summary
```http
GET /api/expenses/summary/stats?startDate=2024-01-01&endDate=2024-01-31
Authorization: Bearer <token>
```

#### Get Monthly Trend
```http
GET /api/expenses/trends/monthly?year=2024
Authorization: Bearer <token>
```

### Budgets

#### Create Budget
```http
POST /api/budgets
Authorization: Bearer <token>
Content-Type: application/json

{
  "category": "Food",
  "amount": 500,
  "period": "monthly",
  "startDate": "2024-01-01",
  "endDate": "2024-01-31",
  "alertThreshold": 80
}
```

#### Get All Budgets
```http
GET /api/budgets?category=Food&period=monthly
Authorization: Bearer <token>
```

#### Get Single Budget
```http
GET /api/budgets/:id
Authorization: Bearer <token>
```

#### Update Budget
```http
PUT /api/budgets/:id
Authorization: Bearer <token>
```

#### Delete Budget
```http
DELETE /api/budgets/:id
Authorization: Bearer <token>
```

#### Get Budget Overview
```http
GET /api/budgets/overview/all
Authorization: Bearer <token>
```

### Statistics

#### Get Summary Stats
```http
GET /api/stats/summary?startDate=2024-01-01&endDate=2024-01-31
Authorization: Bearer <token>
```

#### Get Daily Trend
```http
GET /api/stats/daily-trend?startDate=2024-01-01&endDate=2024-01-31
Authorization: Bearer <token>
```

#### Get Top Categories
```http
GET /api/stats/top-categories?limit=5&startDate=2024-01-01&endDate=2024-01-31
Authorization: Bearer <token>
```

#### Compare Periods
```http
GET /api/stats/compare?period1Start=2024-01-01&period1End=2024-01-31&period2Start=2024-02-01&period2End=2024-02-29
Authorization: Bearer <token>
```

## 🐳 Docker Deployment

### Using Docker Compose

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Using Docker only

```bash
# Build image
docker build -t expense-tracker-api .

# Run container
docker run -d \
  -p 3000:3000 \
  --env-file .env \
  --name expense-tracker-api \
  expense-tracker-api
```

## 📁 Project Structure

```
expense-tracker-api/
├── src/
│   ├── config/
│   │   └── db.js                 # MongoDB configuration
│   ├── controllers/
│   │   ├── auth.controller.js    # Authentication logic
│   │   ├── expense.controller.js # Expense operations
│   │   ├── budget.controller.js  # Budget management
│   │   └── stats.controller.js   # Statistics & analytics
│   ├── middleware/
│   │   ├── auth.js              # JWT authentication
│   │   ├── errorHandler.js      # Error handling
│   │   ├── rateLimiter.js       # Rate limiting
│   │   └── validator.js         # Input validation
│   ├── models/
│   │   ├── User.js              # User schema
│   │   ├── Expense.js           # Expense schema
│   │   └── Budget.js            # Budget schema
│   ├── routes/
│   │   ├── auth.routes.js       # Auth routes
│   │   ├── expense.routes.js    # Expense routes
│   │   ├── budget.routes.js     # Budget routes
│   │   └── stats.routes.js      # Stats routes
│   ├── utils/
│   │   └── logger.js            # Winston logger
│   ├── app.js                   # Express app
│   └── server.js                # Server entry point
├── tests/                       # Test files
├── logs/                        # Log files
├── .env.example                 # Environment template
├── .gitignore                  # Git ignore rules
├── Dockerfile                   # Docker configuration
├── docker-compose.yml          # Docker Compose config
├── package.json                # Dependencies
└── README.md                   # This file
```

## 🔒 Security Features

- Password hashing with bcryptjs
- JWT token authentication
- Rate limiting (configurable)
- Input validation with express-validator
- CORS protection
- Helmet.js security headers
- MongoDB injection prevention
- Environment-based configuration

## 📊 Available Categories

- Food
- Transport
- Rent
- Utilities
- Entertainment
- Healthcare
- Shopping
- Education
- Travel
- Investment
- Other

## 💰 Supported Currencies

- USD - US Dollar
- EUR - Euro
- GBP - British Pound
- NGN - Nigerian Naira
- INR - Indian Rupee
- CAD - Canadian Dollar
- AUD - Australian Dollar

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm test -- --coverage

# Run tests in watch mode
npm run test:watch
```

## 📝 License

ISC

## 👥 Support

For issues and questions, please open an issue on GitHub.

## 🎯 Roadmap

- [ ] Add recurring expenses
- [ ] Email notifications for budget alerts
- [ ] Export data (CSV, PDF)
- [ ] Multi-currency support
- [ ] Receipt upload
- [ ] Shared budgets
- [ ] Mobile app integration
- [ ] Advanced analytics dashboard

---

Made with ❤️ for better financial management
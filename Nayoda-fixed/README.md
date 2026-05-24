# Freelance Marketplace Platform

A comprehensive real-time freelance marketplace platform built with modern web technologies, featuring secure payments, real-time chat, and intelligent reputation management.

## 🚀 Features

### Core Functionality
- **User Authentication**: JWT-based auth with role-based access (Freelancer, Client, Admin)
- **Project Management**: Create, bid, and manage freelance projects
- **Real-time Chat**: Socket.IO powered messaging with typing indicators
- **Payment Integration**: Secure payments with escrow system
- **Reputation System**: Weighted reviews with fraud detection
- **Admin Panel**: Comprehensive platform management

### Advanced Features
- **Smart Matching**: AI-powered freelancer-project matching
- **Fraud Detection**: Automated fake review detection
- **Real-time Notifications**: Live updates for all activities
- **File Management**: Cloudinary integration for uploads
- **Email System**: Automated notifications and verification

## 🛠 Tech Stack

### Frontend
- **React 19** - Modern React with hooks
- **Redux Toolkit** - State management
- **Tailwind CSS** - Utility-first styling
- **React Query** - Server state management
- **Socket.IO Client** - Real-time communication
- **React Router** - Client-side routing

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB Atlas** - NoSQL database
- **Socket.IO** - Real-time bidirectional communication
- **JWT** - Authentication tokens
- **Bcrypt** - Password hashing

### Integrations
- **Razorpay/Stripe** - Payment processing
- **Cloudinary** - File storage and optimization
- **Nodemailer** - Email services
- **Redis** - Caching (optional)

## 📁 Project Structure

```
freelance-marketplace/
├── server/                          # Backend
│   ├── src/
│   │   ├── controllers/            # Route handlers
│   │   ├── models/                 # MongoDB schemas
│   │   ├── routes/                 # API routes
│   │   ├── middlewares/            # Custom middleware
│   │   ├── config/                 # Configuration files
│   │   ├── utils/                  # Utility functions
│   │   ├── sockets/                # Socket.IO handlers
│   │   └── app.js                  # Express app setup
│   ├── package.json
│   └── .env                        # Environment variables
├── client/                         # Frontend
│   ├── src/
│   │   ├── components/             # Reusable components
│   │   ├── pages/                  # Page components
│   │   ├── store/                  # Redux store & slices
│   │   ├── services/               # API services
│   │   ├── hooks/                  # Custom hooks
│   │   ├── utils/                  # Utility functions
│   │   └── assets/                 # Static assets
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
└── README.md
```

## 🔧 Installation & Setup

### Prerequisites
- Node.js (v18+)
- MongoDB Atlas account
- Git

### Backend Setup

1. **Navigate to server directory:**
   ```bash
   cd freelance-marketplace/server
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Configuration:**
   Create `.env` file in `server/src/`:
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/freelanceDB
   JWT_SECRET=your_jwt_secret_key
   JWT_REFRESH_SECRET=your_refresh_secret_key
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password
   CLIENT_URL=http://localhost:5174
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   RAZORPAY_KEY_ID=your_razorpay_key
   RAZORPAY_KEY_SECRET=your_razorpay_secret
   REDIS_URL=redis://localhost:6379 (optional)
   ```

4. **Start the server:**
   ```bash
   npm run dev
   ```

### Frontend Setup

1. **Navigate to client directory:**
   ```bash
   cd freelance-marketplace/client
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Configuration:**
   Create `.env` file in `client/`:
   ```env
   VITE_API_URL=http://localhost:5000/api
   VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

## 🏃‍♂️ Running the Project

To run the full application, you need to start both the backend and frontend servers:

1. **Open two terminal windows/tabs**

2. **In the first terminal (Backend):**
   ```bash
   cd freelance-marketplace/server
   npm run dev
   ```

3. **In the second terminal (Frontend):**
   ```bash
   cd freelance-marketplace/client
   npm run dev
   ```

The backend will run on `http://localhost:5000` and the frontend on `http://localhost:5174`.

Make sure the `CLIENT_URL` in `server/.env` matches your frontend port (currently set to 5174).

## 🚀 Deployment

### Backend Deployment (Railway/Vercel)

1. **Environment Variables:**
   Set all environment variables in your deployment platform.

2. **Build Command:**
   ```bash
   npm run build
   ```

3. **Start Command:**
   ```bash
   npm start
   ```

### Frontend Deployment (Vercel/Netlify)

1. **Build Command:**
   ```bash
   npm run build
   ```

2. **Publish Directory:**
   `dist`

3. **Environment Variables:**
   Set `VITE_API_URL` to your backend URL.

## 📊 Database Schema

### Collections Overview

- **Users**: User accounts with roles
- **Freelancers**: Extended freelancer profiles
- **Clients**: Extended client profiles
- **Gigs**: Project listings
- **Proposals**: Freelancer bids
- **Reviews**: Reputation system
- **Messages**: Chat history
- **Payments**: Transaction records
- **Notifications**: User notifications
- **Disputes**: Conflict resolution
- **AdminLogs**: Administrative actions

## 🔐 Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Authentication**: Secure token-based auth
- **Rate Limiting**: API request throttling
- **Input Validation**: Joi/Zod schema validation
- **CORS Protection**: Configured cross-origin policies
- **Helmet.js**: Security headers
- **File Upload Security**: Cloudinary with restrictions

## 🎯 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh-token` - Refresh access token

### Gigs/Projects
- `GET /api/gigs` - List gigs with filters
- `POST /api/gigs` - Create new gig
- `GET /api/gigs/:id` - Get gig details
- `PUT /api/gigs/:id` - Update gig
- `DELETE /api/gigs/:id` - Delete gig

### Chat System
- `GET /api/messages/:conversationId` - Get messages
- `POST /api/messages` - Send message
- `PUT /api/messages/read` - Mark as read

## 🔄 Real-time Events

### Socket.IO Events
- `user_online` - User comes online
- `send_message` - Send chat message
- `typing_start/typing_stop` - Typing indicators
- `notification` - Real-time notifications
- `proposal_update` - Proposal status changes

## 🤖 Fraud Detection Logic

### Review Analysis
- **Spam Detection**: Pattern matching for suspicious content
- **Duplicate Detection**: Similarity analysis between reviews
- **Timing Analysis**: Review timing patterns
- **Consistency Check**: Cross-reference with project data

### Reputation Scoring
- **Weighted Algorithm**: Project value, completion rate, timeliness
- **Decay Factor**: Recent activity weighting
- **Peer Review**: Community validation

## 📈 Performance Optimizations

- **Lazy Loading**: Component and route lazy loading
- **Code Splitting**: Dynamic imports
- **Image Optimization**: Cloudinary transformations
- **Caching**: Redis for session and data caching
- **Database Indexing**: Optimized MongoDB queries
- **Compression**: Gzip compression for responses

## 🧪 Testing

```bash
# Backend tests
cd server
npm test

# Frontend tests
cd client
npm test
```

## 📝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support, email support@freelancemarketplace.com or join our Discord community.

## 🔄 Future Enhancements

- [ ] AI-powered project recommendations
- [ ] Advanced analytics dashboard
- [ ] Mobile app development
- [ ] Multi-language support
- [ ] Advanced dispute resolution system
- [ ] Integration with popular tools (GitHub, Slack, etc.)

---

**Built with ❤️ for the freelance community**
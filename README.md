# Princess Voyage - Bus Booking Application

## Overview
Princess Voyage is a full-stack bus booking application with user authentication and secure payment processing.

## Features
- **User Authentication**: Signup and login with password hashing using bcrypt
- **Bus Booking**: Reserve tickets for various bus routes
- **Payment Options**: Support for Mobile Money and Orange Money
- **QR Code Tickets**: Generate and save booking tickets with QR codes
- **Database**: SQLite database for persistent user and booking data

## Tech Stack
- **Backend**: Node.js with Express.js
- **Database**: SQLite3
- **Security**: Bcrypt for password hashing
- **Frontend**: HTML5, CSS3, JavaScript
- **Ticket Generation**: HTML2Canvas, QRious

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Server
```bash
npm start
```

Or for development:
```bash
npm run dev
```

The application will be available at: `http://localhost:3000`

## Database Schema

### Users Table
- `id`: Primary key (auto-increment)
- `name`: User's full name
- `phone`: User's phone number (unique)
- `password`: Hashed password (bcrypt)

### Bookings Table
- `id`: Primary key (auto-increment)
- `user_id`: Foreign key to users table
- `route`: Bus route (e.g., "Douala-Yaounde")
- `payment`: Payment method (e.g., "Mobile Money")
- `created_at`: Timestamp of booking

## API Endpoints

### Authentication
- **POST** `/api/signup` - Create new account
  - Request: `{ name, phone, password }`
  - Response: `{ success, token, user }`

- **POST** `/api/login` - Login to account
  - Request: `{ phone, password }`
  - Response: `{ success, token, user }`

### Bookings
- **POST** `/api/book` - Create a booking
  - Request: `{ userId, route, payment }`
  - Response: `{ success, bookingId }`

## File Structure
```
Princess V/
├── project/
│   └── server.js          # Express server configuration
├── public/
│   ├── index.html         # Home page
│   ├── login.html         # Login page
│   ├── signup.html        # Signup page
│   ├── payment.html       # Payment page
│   ├── ticket.html        # Ticket confirmation
│   ├── script.js          # Main JavaScript
│   ├── payment.js         # Payment logic
│   ├── ticket.js          # Ticket generation
│   └── style.css          # Styling
├── images/               # Payment provider logos
├── package.json          # Dependencies
└── busapp.db            # SQLite database (auto-created)
```

## Notes
- The database automatically creates tables on first run
- Passwords are hashed using bcrypt with a salt round of 10
- All user data is saved persistently in SQLite database
- User phone numbers must be unique to prevent duplicate accounts

## Troubleshooting

### Port Already in Use
If port 3000 is already in use, modify the port in `project/server.js`:
```javascript
const port = 3001; // Change to available port
```

### Database Issues
If you encounter database errors, delete `busapp.db` to reset:
```bash
rm busapp.db
npm start
```

## Future Enhancements
- Implement JWT token authentication
- Add email verification
- Payment gateway integration
- Admin dashboard
- Booking history and management

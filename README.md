# EventHive - Event Management API

## Project Overview

EventHive is an event management REST API built with Node.js, Express.js, TypeScript, and PostgreSQL.

It allows users to register, log in, explore events, book tickets, and manage their bookings. Organizers can create, update, and delete their own events.

The system uses JWT authentication and role-based authorization to protect restricted operations.

## Technologies Used

- Node.js
- Express.js
- TypeScript
- PostgreSQL
- Neon Database
- JSON Web Token (JWT)
- bcrypt
- pg

## Features

### Authentication
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Access and refresh tokens.

### User Roles
- **Attendee:** Browse events, book tickets, view personal bookings, and cancel bookings.
- **Organizer:** Create, update, and delete their own events.

### Event Management
- Create new events.
- View all available events.
- View event details.
- Search events.
- Update and delete events.
- Manage available seats.

### Booking Management
- Book tickets for events.
- Calculate total booking prices.
- View personal booking history.
- Cancel bookings.
- Automatically restore available seats after cancellation.

## Project Structure

```text
src/
├── config/
│   └── index.ts
├── db/
│   └── index.ts
├── middleware/
│   └── auth.middleware.ts
├── modules/
│   ├── auth/
│   │   ├── auth.router.ts
│   │   ├── auth.controller.ts
│   │   └── auth.service.ts
│   ├── event/
│   │   ├── event.router.ts
│   │   ├── event.controller.ts
│   │   └── event.service.ts
│   └── booking/
│       ├── booking.router.ts
│       ├── booking.controller.ts
│       └── booking.service.ts
├── types/
│   └── express/
│       └── index.d.ts
├── app.ts
└── server.ts
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone [REPOSITORY_URL](https://github.com/Beyond-Sifat/Eventhive_api.git)
```

### 2. Navigate to the project directory

```bash
cd Eventhive_api
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the root directory and add the following variables:

```env
PORT=3000
DATABASE_URL=your_neon_database_url
JWT_SECRET=your_access_secret
JWT_EXPIRES_IN=your_refresh_secret
```

Replace the example values with your actual configuration.

**Note:** Never share or commit your `.env` file.

### 5. Run the development server

```bash
npm run dev
```

The API will be available at:

```text
http://localhost:3000
```

### Authentication Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/auth/signup` | Register a new user | Public |
| POST | `/auth/login` | Login user | Public |

### Event Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/events` | Get all events | Public |
| GET | `/events/:id` | Get event details | Public |
| POST | `/events` | Create an event | Organizer |
| PATCH | `/events/:id` | Update an event | Organizer |
| DELETE | `/events/:id` | Delete an event | Organizer |

### Booking Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/bookings` | Book event tickets | Authenticated |
| GET | `/bookings` | Get personal bookings | Authenticated |
| PATCH | `/bookings/:id/cancel` | Cancel a booking | Authenticated |

## Authentication

EventHive uses JSON Web Tokens (JWT) for authentication.

After successfully logging in, the user receives authentication tokens.

For protected endpoints, include the access token in the request header:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

The system uses role-based authorization to restrict certain operations.

- Only organizers can create, update, and delete events.
- Users can only manage their own bookings.
- Organizers cannot book their own events.

## Database Structure

The project uses PostgreSQL with three main tables:

### Users

Stores user information, including name, email, hashed password, and role.

### Events

Stores event information, including title, description, category, date, location, total seats, available seats, price, and organizer ID.

### Bookings

Stores booking information, including event ID, attendee ID, number of tickets, total price, and booking status.

## Error Handling

The API returns appropriate HTTP status codes and JSON responses for different situations, including:

- `200` - Successful request.
- `201` - Resource created successfully.
- `400` - Invalid request or input.
- `401` - Authentication required or invalid token.
- `403` - Access forbidden.
- `404` - Resource not found.
- `409` - Conflict, such as an already-cancelled booking.

## Technical Q&A Video

[JWT](https://drive.google.com/file/d/1RZVzb3hoEARA3JFnFH8bHPPTrv6pVu_e/view?usp=sharing)

[RBAC](https://drive.google.com/file/d/19iYhjDCNFW0U_Gxl3PVgigDUgffTWwnC/view?usp=sharing)

## Author

**Syed Sifat**

EventHive - Event Management API
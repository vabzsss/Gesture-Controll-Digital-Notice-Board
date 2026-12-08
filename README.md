# Gesture Controlled Digital Notice Board

## 📌 Project Overview

The **Gesture Controlled Digital Notice Board** is a web-based application designed to make notice management smarter, easier, and more interactive. It allows administrators to create, update, delete, and manage notices through an admin dashboard.

The system displays active notices on a digital notice board, where notices automatically rotate after a fixed interval. It also supports hand gesture recognition using a webcam, allowing users to navigate and interact with notices without touching the screen.

The project uses the MERN stack for application development and Socket.IO for real-time communication.

## 🎯 Objectives

- Digitize the traditional notice board system.
- Provide centralized notice management.
- Enable real-time notice updates.
- Implement touchless interaction using hand gestures.
- Automatically display and rotate active notices.

## ✨ Features

### 1. Admin Authentication
- Secure admin login.
- Authentication and authorization.
- Protected admin dashboard.

### 2. Notice Management (CRUD)
- Add new notices.
- View all notices.
- Edit existing notices.
- Delete notices.
- Manage notice expiry dates.

### 3. Digital Notice Display
- Display all active notices.
- Automatically rotate notices every 10 seconds.
- Hide expired notices.
- Clean and user-friendly interface.

### 4. Hand Gesture Recognition
The system uses MediaPipe Hands to recognize hand gestures through a webcam.

| Hand Gesture | Action |
|---|---|
| Move Hand Left | Next Notice |
| Move Hand Right | Previous Notice |
| Move Hand Up | Scroll Notice |
| Move Hand Down | Clear / Reset Display |

### 5. Real-Time Updates
- Socket.IO enables real-time communication between the admin dashboard and public notice board.
- Newly added or updated notices can be reflected without manually refreshing the display.

## 🛠️ Technologies Used

**Frontend**
- React.js
- HTML5
- CSS3
- JavaScript

**Backend**
- Node.js
- Express.js
- REST APIs
- JWT Authentication
- Socket.IO

**Database**
- MongoDB Atlas
- Mongoose

**Gesture Recognition**
- MediaPipe Hands
- Webcam API

**Development Tools**
- Visual Studio Code
- Git & GitHub
- Postman

## 🏗️ Project Architecture

The application follows a client-server architecture.

1. The React frontend provides the admin dashboard and public notice board.
2. The Node.js and Express.js backend handles API requests and business logic.
3. MongoDB stores admin and notice information.
4. Socket.IO provides real-time communication.
5. MediaPipe Hands detects hand movements through the webcam and triggers corresponding actions on the notice board.

## 📂 Project Structure

```text
Gesture-Controlled-Digital-Notice-Board/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       └── App.js
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── server.js
│   └── package.json
│
├── README.md
└── .gitignore
```

## ⚙️ Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account
- Git
- Webcam

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd Gesture-Controlled-Digital-Notice-Board
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend server:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm start
```

The frontend and backend will run on their configured local ports.

## 🔄 Application Workflow

1. The administrator logs into the system.
2. The admin dashboard opens after successful authentication.
3. The administrator creates and manages notices.
4. Notice information is stored in MongoDB.
5. Socket.IO sends real-time updates to the public notice board.
6. Active notices are displayed and automatically rotated.
7. Users interact with the notice board through hand gestures.

## 🔐 Security

- JWT-based authentication.
- Password hashing using bcrypt.
- Protected routes for administrative operations.
- Environment variables for sensitive configuration.

## 🚀 Future Enhancements

- Multiple administrator roles.
- Image and document attachments in notices.
- Text-to-speech announcement functionality.
- Support for multiple display screens.
- Advanced gesture recognition.
- Analytics for notice views.

## 👨‍💻 Contributors

Developed as an academic project by a team of 3 members.

## 📄 License

This project is developed for educational purposes.


# ChatGPT Clone - Setup Instructions

This is a full-stack ChatGPT clone built with Laravel 12 (backend) and React (frontend).

## Features
- User authentication (Register/Login/Logout) with Laravel Sanctum
- Multiple chat conversations
- AI-powered chat using OpenAI API
- Real-time updates using Pusher
- Modern UI with Bootstrap

## Prerequisites
- PHP 8.2+
- Composer
- Node.js & npm
- MySQL database
- OpenAI API key
- Pusher account (optional for real-time features)

## Backend Setup (Laravel)

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install PHP dependencies:
   ```bash
   composer install
   ```

3. Copy the environment file:
   ```bash
   cp .env.example .env
   ```

4. Generate application key:
   ```bash
   php artisan key:generate
   ```

5. Configure your database in `.env`:
   ```
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=chat_app
   DB_USERNAME=root
   DB_PASSWORD=your_password
   ```

6. Add your OpenAI API key in `.env`:
   ```
   OPENAI_API_KEY=your_openai_api_key
   ```

7. Run migrations:
   ```bash
   php artisan migrate
   ```

8. Start the Laravel server:
   ```bash
   php artisan serve
   ```

The backend will run at `http://localhost:8000`

## Frontend Setup (React)

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

The frontend will run at `http://localhost:5173`

## Configuration

### Pusher (Real-time)
The app uses Pusher for real-time chat updates. Configure in `backend/.env`:
```
PUSHER_APP_ID=your_app_id
PUSHER_APP_KEY=your_app_key
PUSHER_APP_SECRET=your_app_secret
PUSHER_APP_CLUSTER=your_cluster
```

### OpenAI
Get your API key from https://platform.openai.com/api-keys and add it to `backend/.env`:
```
OPENAI_API_KEY=sk-...
```

## API Endpoints

### Authentication
- `POST /api/register` - Register new user
- `POST /api/login` - Login user
- `POST /api/logout` - Logout user (protected)
- `GET /api/user` - Get current user (protected)

### Chat
- `GET /api/chats` - Get all user chats (protected)
- `POST /api/chats` - Create new chat (protected)
- `GET /api/chats/{id}/messages` - Get chat messages (protected)
- `POST /api/chats/{id}/messages` - Send message (protected)
- `DELETE /api/chats/{id}` - Delete chat (protected)

## Project Structure

```
chatIA/
├── backend/                 # Laravel application
│   ├── app/
│   │   ├── Http/Controllers/
│   │   │   ├── AuthController.php
│   │   │   └── ChatController.php
│   │   └── Models/
│   │       ├── Chat.php
│   │       ├── Message.php
│   │       └── User.php
│   ├── config/             # Configuration files
│   ├── database/migrations/ # Database migrations
│   └── routes/api.php       # API routes
│
└── frontend/               # React application
    ├── src/
    │   ├── api/            # API service
    │   ├── components/     # React components
    │   ├── pages/          # Page components
    │   │   ├── Chat.jsx
    │   │   ├── Login.jsx
    │   │   └── Register.jsx
    │   └── App.jsx
    └── package.json
```

## Usage

1. Start both backend and frontend servers
2. Open http://localhost:5173 in your browser
3. Register a new account or login
4. Start chatting with the AI assistant
5. Create multiple conversations
6. Delete conversations as needed

## License

MIT

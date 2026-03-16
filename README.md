# Mini Project - Full Stack Application

A modern full-stack web application combining a **FastAPI** backend with **React + Vite** frontend, featuring integration with Google's Generative AI (Gemini API).

## 📋 Project Structure

```
.
├── backend/                    # FastAPI Python backend
│   ├── main.py                # Main application entry point
│   ├── models.py              # Database models
│   ├── schemas.py             # Pydantic schemas for validation
│   ├── database.py            # Database configuration
│   ├── gemini_service.py      # Google Generative AI integration
│   ├── requirements.txt        # Python dependencies
│   └── test_err.py            # Error testing/logging
├── frontend/                   # React + Vite frontend
│   ├── src/
│   │   ├── App.jsx            # Main React component
│   │   ├── main.jsx           # Entry point
│   │   ├── App.css            # Application styles
│   │   └── index.css          # Global styles
│   ├── package.json           # npm dependencies
│   ├── vite.config.js         # Vite configuration
│   ├── index.html             # HTML template
│   └── public/                # Static assets
└── README.md                   # This file
```

## 🛠 Technology Stack

### Backend
- **FastAPI** - Modern, fast web framework for building APIs
- **SQLAlchemy** - SQL toolkit and Object-Relational Mapping (ORM)
- **Uvicorn** - ASGI server for running FastAPI
- **Google Generative AI** - Integration with Gemini API
- **Pydantic** - Data validation and settings management

### Frontend
- **React 19** - UI library
- **Vite** - Next generation frontend tooling
- **React Markdown** - Markdown rendering in React
- **Lucide React** - Modern icon library
- **ESLint** - Code quality tool

## ⚙️ Installation

### Prerequisites
- Python 3.8+ (for backend)
- Node.js 16+ and npm (for frontend)
- Git

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment (if not already created):
   ```bash
   python -m venv venv
   ```

3. Activate the virtual environment:
   - **Windows:**
     ```bash
     .\venv\Scripts\Activate.ps1
     ```
   - **Mac/Linux:**
     ```bash
     source venv/bin/activate
     ```

4. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

## 🚀 Running the Application

### Backend

1. Ensure you're in the backend directory with the virtual environment activated
2. Start the FastAPI development server:
   ```bash
   python main.py
   ```
   - The API will be available at `http://localhost:8000`
   - Interactive API documentation at `http://localhost:8000/docs`

### Frontend

1. Ensure you're in the frontend directory
2. Start the development server:
   ```bash
   npm run dev
   ```
   - The frontend will typically be available at `http://localhost:5173`

### Running Both Simultaneously

You can run both services in separate terminal windows/tabs:
- Terminal 1: Backend (`cd backend && python main.py`)
- Terminal 2: Frontend (`cd frontend && npm run dev`)

## 📦 Building for Production

### Backend
The FastAPI application is production-ready. Deploy using:
```bash
uvicorn main:app --host 0.0.0.0 --port 8000
```

### Frontend
Build the frontend for production:
```bash
npm run build
```
This generates an optimized production build in the `dist/` directory.

## 🔧 Available Scripts

### Frontend Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build locally

## 📝 Environment Configuration

### Backend Environment
- Set environment variables as needed for database connection
- Configure Google Generative AI credentials in `gemini_service.py`

### Frontend Environment
- API base URL can be configured in your React components
- Update the API endpoint if your backend runs on a different port/host

## 🔐 API Integration

The application integrates with:
- **Google Generative AI (Gemini)** - Ensure you have API credentials configured in the backend

## 📚 Additional Resources

- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)
- [SQLAlchemy Documentation](https://docs.sqlalchemy.org/)

## 🐛 Troubleshooting

### Backend Issues
- Ensure Python 3.8+ is installed
- Check virtual environment is activated
- Verify all dependencies installed: `pip list`
- Check error logs in `error_log.txt` and `test_err.py`

### Frontend Issues
- Clear node_modules and reinstall: `rm -r node_modules && npm install`
- Clear npm cache: `npm cache clean --force`
- Check Vite configuration in `vite.config.js`

### Connection Issues
- Verify backend is running on `http://localhost:8000`
- Update API URLs in React components if using different ports
- Check CORS configuration in FastAPI if API calls are blocked

## 📄 License

This is a mini project for educational/development purposes.

---

**Happy coding!** 🚀

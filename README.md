# Taka Smart Waste Management System

Taka Smart is an AI-powered waste management platform designed to improve waste classification, collection, and monitoring. It helps users scan waste for proper classification, request collection services, earn rewards, and allows admins and collectors to efficiently manage waste operations.

# Features

- Users
  - Register and log in
  - Upload or scan waste images for AI-based classification
  - Earn points for proper waste disposal
  - Request waste collection services
  - View scan history, rewards, and nearby collection points

- Admin
  - Monitor users, scans, and waste collection requests
  - Assign tasks to collectors and verify completion
  - Generate analytics and downloadable reports

- Collector
  - View assigned tasks and routes
  - Update task status and submit proof of collection

---

# System Architecture

- Frontend: React.js  
- Backend:Python Flask  
- Database: SQLite  
- AI Module:RoboFlow datasets for waste classification  

Workflow;  
1. User registers and logs in  
2. Scans waste → AI classifies waste type  
3. User earns points and requests collection  
4. Admin assigns task → Collector completes and submits proof  
5. Admin verifies completion → Analytics updated  



# Technologies Used

- React.js, CSS  
- Python Flask  
- SQLite  
- RESTful APIs  
- RoboFlow AI datasets  



# Installation

1. Clone the repository:  
``bash
git clone <repository-url>
cd taka-smart
2.Install backend dependencies:
pip install -r requirements.txt
3.Install frontend dependencies:
cd frontend
npm install
4.Run backend server:
python app.py
5.Run frontend:
npm start
5.Access the app at http://localhost:3000
6.Usage
Users: Scan waste, earn rewards, request collection
Admins: Monitor system, assign tasks, view analytics
Collectors: Manage tasks, update status, submit proof
Testing
Unit testing for frontend, backend, and AI module
Integration testing for frontend-backend-database flow
System testing of full workflow
API testing with Postman (GET, POST, PUT, DELETE requests)

# Smart Disaster Response MIS

A complete Management Information System for disaster response.

## Tech Stack
- **Frontend**: React.js, Tailwind CSS, Recharts, Axios, React Router.
- **Backend**: Node.js, Express.js, JWT, Bcrypt, MS SQL Server (`mssql`).
- **Database**: Microsoft SQL Server (T-SQL).

## Setup Instructions

### 1. Database Setup
1. Open SQL Server Management Studio (SSMS).
2. Execute the script located at `database/setup.sql`.
3. This will create the `DisasterMIS` database, all tables, triggers, views, and sample data.

### 2. Backend Setup
1. Navigate to the `backend/` directory.
2. Open `.env` and update the database credentials (`DB_USER`, `DB_PASSWORD`, `DB_SERVER`).
3. Run `npm install` to install dependencies.
4. Run `npm run seed` to initialize proper password hashes for sample users.
5. Run `npm start` to start the server at `http://localhost:5000`.

### 3. Frontend Setup
1. Navigate to the `frontend/` directory.
2. Run `npm install`.
3. Run `npm run dev` to start the development server.
4. Open the app in your browser (usually `http://localhost:5173`).

## Login Credentials
- **Admin**: admin@mis.com / password123
- **Operator**: operator@mis.com / password123
- **Officer**: officer@mis.com / password123
- **Warehouse**: warehouse@mis.com / password123
- **Finance**: finance@mis.com / password123

## Key Features
- **Dashboard**: Real-time analytics with charts (Incidents by Type, Severity, etc.).
- **Emergency Reporting**: Quick reporting of disasters with location and severity.
- **RBAC**: Role-Based Access Control (Admin, Operator, Field Officer, etc.).
- **Inventory**: Warehouse management with low-stock alerts.
- **Approvals**: Workflow for resource distribution and rescue deployments.
- **Audit Logs**: Full traceability of all critical actions.
- **Transactions**: Atomic SQL transactions for data integrity.

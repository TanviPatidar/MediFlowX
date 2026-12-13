# MediFlowX

### Less Waiting. More Healing.

**Smart Hospital OPD Queue Management & Digital Health Records System**

MediFlowX is a full-stack healthcare management prototype designed to simplify outpatient department (OPD) operations through digital appointments, live queue tracking, electronic health records and experimental AI-assisted waiting-time prediction.

![React](https://img.shields.io/badge/React-Frontend-61DAFB) ![Node.js](https://img.shields.io/badge/Node.js-Backend-339933) ![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248) ![Python](https://img.shields.io/badge/Python-ML-3776AB) ![Status](https://img.shields.io/badge/Status-Academic%20Prototype-0D9488)

## Problem Statement

Traditional OPD workflows often involve long physical queues, uncertain waiting times, manual appointment handling and fragmented medical records. MediFlowX brings these operations into a single digital platform for patients, doctors and hospital administrators.

## Key Features

| Patient Portal | Doctor Portal | Admin Portal |
| --- | --- | --- |
| Search doctors and book appointments | View assigned appointments | Manage doctors and schedules |
| Digital OPD tickets with QR references | Monitor patient queues | Manage patient check-ins |
| Live token and waiting-time tracking | Start and complete consultations | Authorize emergency priority |
| Digital health card and medical records | Create consultation records | View patient and appointment information |
| View and print prescriptions | Create digital prescriptions | Monitor analytics and hospital settings |
| Simulated consultation payments | View assigned patient history | Configure platform fees |

### Additional Capabilities

- Role-specific login portals with JWT authentication and server-side authorization.
- English and Hindi language support.
- Live queue refresh at five-second intervals.
- Staff-authorized emergency priority without interrupting an ongoing consultation.
- Experimental AI waiting-time estimates with a conventional queue estimate as fallback.
- Simulated UPI, card and net banking payments; no real money is collected.

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, React Router, Axios, Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| Machine Learning | Python, FastAPI, XGBoost |
| Version Control | Git, GitHub |

## System Architecture

```mermaid
flowchart TD
    P[Patient Portal] --> F[React Frontend]
    D[Doctor Portal] --> F
    A[Admin Portal] --> F
    F -->|REST API / JWT| B[Express Backend]
    B --> M[(MongoDB Atlas)]
    B -->|Experimental wait prediction| ML[FastAPI ML Service]
    ML --> X[XGBoost Residual Model]
    B --> Q[Conventional Queue Estimate]
```

## OPD Workflow

1. A patient registers and selects an available doctor and appointment date.
2. The system generates an appointment token and digital OPD ticket.
3. Hospital staff check the patient into the queue and authorize emergency priority when appropriate.
4. The patient monitors queue position and estimated waiting time.
5. The doctor starts and completes the consultation.
6. Consultation records and digital prescriptions become available to the patient.

## AI-Assisted Waiting-Time Prediction

The experimental ML service combines a queueing approximation with XGBoost residual learning. The model was developed using 36,000 synthetic observations generated through simulation, rather than real patient records.

### Reported Simulation Results

| Method | MAE (minutes) | RMSE (minutes) |
| --- | ---: | ---: |
| M/G/1 approximation | 15.414 | 22.779 |
| Queue-position estimate | **2.406** | **7.057** |
| Hybrid residual model | 2.920 | 7.673 |

The queue-position estimate performed best in this simulation and remains the primary estimate. The hybrid model is experimental and has not been clinically validated. The application continues to provide conventional waiting-time estimates when the ML service is unavailable.

## Project Structure

```text
MediFlowX/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── services/
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   └── package.json
├── ml-service/
│   ├── dataset/
│   ├── models/
│   ├── generate_dataset.py
│   ├── train_model.py
│   ├── queue_model.py
│   ├── main.py
│   └── requirements.txt
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm (a version compatible with the project's Vite dependency)
- Python compatible with the ML dependencies
- MongoDB Atlas account and database connection
- Git

Clone this repository using its GitHub **Code** menu, then open the cloned project directory.

### 1. Backend

```powershell
cd backend
npm ci
```

Create `backend/.env` locally with the required configuration. The following values are placeholders, not working credentials:

```dotenv
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
JWT_EXPIRE=1d
```

Configure the admin account and ML service variables as required by the backend scripts and service configuration. Never commit real credentials.

```powershell
npx nodemon server.js
```

### 2. Frontend

Open a separate terminal in the project root:

```powershell
cd frontend
npm ci
```

Create `frontend/.env`:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

```powershell
npm run dev
```

Open `http://localhost:5173`.

### 3. Machine Learning Service (Optional)

Open another terminal in the project root:

```powershell
cd ml-service
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000
```

If the trained model is missing, consult `generate_dataset.py` and `train_model.py` to regenerate the synthetic dataset and model before starting the service.

FastAPI documentation: `http://127.0.0.1:8000/docs`.

## Login Portals

| Portal | Local URL |
| --- | --- |
| Patient | `http://localhost:5173/login?role=patient` |
| Doctor | `http://localhost:5173/login?role=doctor` |
| Admin | `http://localhost:5173/login?role=admin` |

Patients can register through the application. Doctor accounts are managed by authorized administrators. Admin setup is handled separately through the backend configuration and admin creation script.

## Security and Testing

- Password hashing using bcryptjs.
- JWT authentication and backend role verification.
- Role-based dashboard and API restrictions.
- Patient and doctor record-access filters.
- Environment variables kept outside version control.
- Frontend production build and npm dependency audits completed during local development.
- Login, role authorization and ML fallback tested locally.

These checks do not constitute a comprehensive security audit or clinical validation.

## Limitations

- Academic prototype intended for fictional patient data only.
- Waiting-time estimates are approximate and based on simulation assumptions.
- Payment processing is simulated; no live payment gateway is integrated.
- QR tickets are appointment references, not proof of identity or authorization.
- Emergency priority is staff-managed, not automated medical triage.

## Future Scope

- Validation with appropriately governed real-world OPD data.
- Improved multi-doctor queue modeling and prediction evaluation.
- Secure deployment with monitoring, audit logs and stronger privacy controls.
- Real payment gateway integration with appropriate compliance and verification.
- Appointment reminders and enhanced hospital reporting.

---

Developed as a Computer Science and Engineering minor project.

**MediFlowX — Smarter Queues. Better Care.**

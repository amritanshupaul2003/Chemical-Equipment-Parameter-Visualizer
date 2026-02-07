# Chemical Equipment Parameter Visualizer

**A comprehensive full-stack application designed to revolutionize how chemical engineers visualize and analyze equipment parameter data.**

## 🎯 Project Aim

This project aims to bridge the gap between raw data collection and actionable insights in chemical engineering. Chemical equipment generates vast amounts of parameter data (temperature, pressure, flow rates, etc.). Interpreting this data in raw CSV format is inefficient and prone to errors.

**Our solution provides:**
-   **Instant Visualization**: Converting static rows of numbers into dynamic, interactive charts.
-   **Data Integrity**: Validating uploads to ensure only correct data formats are processed.
-   **Accessible Analysis**: A user-friendly web interface that requires no programming knowledge to operate, unlike raw Python scripts.
-   **Centralized Management**: Storing and organizing multiple datasets in one secure location.

---

## 🏗 Project Structure

-   **`backend/`** (Django): The powerhouse. Handles data validation, processing with Pandas/NumPy, database interactions, and authenticates users via JWT.
-   **`frontend/`** (Next.js): The interface. A modern React application using Tailwind CSS for styling and Recharts for data visualization, communicating with the backend via a REST API.

---

https://github.com/user-attachments/assets/414b236e-0ae4-470c-a858-222d22ab8827

## 🚀 Getting Started

Follow these detailed steps to set up the project on your local machine.

### Prerequisites
Ensure you have the following installed:
-   **Python** (3.10 or newer)
-   **Node.js** (18.0 or newer)
-   **Git** (for version control)

### Step 1: Clone the Repository

First, get the code on your machine:

```bash
git clone https://github.com/amritanshupaul2003/Chemical-Equipment-Parameter-Visualizer.git
cd "Chemical Equipment Parameter Visualizer"
```

### Step 2: Backend Setup (Django)

The backend must be running for the application to work.

1.  **Open a terminal** and navigate to the backend folder:
    ```bash
    cd backend
    ```

2.  **Create a Virtual Environment**:
    Isolate project dependencies to avoid conflicts.
    ```bash
    # Windows
    python -m venv .venv
    
    # macOS / Linux
    python3 -m venv .venv
    ```

3.  **Activate the Virtual Environment**:
    *You will see `(.venv)` appear in your terminal prompt.*
    ```bash
    # Windows
    .venv\Scripts\activate
    
    # macOS / Linux
    source .venv/bin/activate
    ```

4.  **Install Python Dependencies**:
    ```bash
    pip install -r requirements.txt
    ```

5.  **Initialize the Database**:
    Set up the local SQLite database.
    ```bash
    python manage.py migrate
    ```

6.  **Create a Superuser (Optional)**:
    If you want access to the Django admin panel (`/admin`).
    ```bash
    python manage.py createsuperuser
    ```

7.  **Start the Backend Server**:
    ```bash
    python manage.py runserver
    ```
    ✅ The API is now running at `http://localhost:8000`. **Keep this terminal open.**

### Step 3: Frontend Setup (Next.js)

The frontend runs in a separate process.

1.  **Open a NEW terminal window** (do not close the backend one) and navigate to the frontend folder:
    ```bash
    cd frontend
    ```

2.  **Install Node Modules**:
    ```bash
    npm install
    ```

3.  **Configure Environment**:
    Create a file named `.env.local` in the `frontend` folder. You can copy the example or create it manually:
    ```bash
    # Windows
    copy .env.local.example .env.local
    
    # macOS / Linux
    cp .env.local.example .env.local
    ```
    *If creating manually, ensure it contains:*
    ```env
    NEXT_PUBLIC_API_URL=http://localhost:8000/api
    NEXT_PUBLIC_APP_NAME=Chemical Equipment Parameter Visualizer
    ```

4.  **Start the Frontend Server**:
    ```bash
    npm run dev
    ```
    ✅ The application is now running at `http://localhost:3000`.

---

## 🖥 Usage Guide

1.  Open your browser and go to `http://localhost:3000`.
2.  **Register** a new account (or login if you created one).
3.  Navigate to the **Upload** page.
4.  Upload a CSV file containing your equipment parameters.
5.  Go to the **Dashboard** to view the automatically generated visualizations of your data.

---

## 🛠 Tech Stack Details

### Backend
-   **Core**: Python, Django 4.x
-   **API**: Django REST Framework (DRF)
-   **Data Processing**: Pandas, NumPy (for statistical analysis and data handling)
-   **Database**: SQLite (Development) / PostgreSQL (Production ready)
-   **Authentication**: SimpleJWT (Token-based auth)

### Frontend
-   **Core**: Next.js 16 (React Framework)
-   **Type Safety**: Typescript
-   **Styling**: Tailwind CSS v4 (Utility-first CSS)
-   **UI Components**: Lucide React (Icons), Framer Motion (Animations)
-   **Charts**: Recharts (Composable chart library)
-   **HTTP Client**: Axios

# ModelMate — Machine Learning Without the Code

**ModelMate** is a full-stack, no-code machine learning platform built as a Final Year Project. It lets anyone — regardless of coding experience — upload data, preprocess it, train ML models, evaluate performance, and understand predictions through an interactive visual interface.

![ModelMate Dashboard](public/images/landing/hero-dashboard.png)

---

## Features

| Feature | Description |
|---|---|
| **Dataset Selection** | Browse curated datasets by industry (Finance, Healthcare, Gaming, Retail) or upload your own CSV |
| **Automated Preprocessing** | Handle missing values, scale features, and encode categoricals — one click |
| **Model Training** | Train Random Forest, Logistic Regression, SVM, Decision Tree, KNN, and Neural Network models |
| **Interactive Evaluation** | Accuracy, Precision, Recall, F1, ROC curve, confusion matrix, and feature importance charts |
| **AutoML** | Automatically search for the best model and hyperparameters using TPOT |
| **Explainability (XAI)** | SHAP value visualisations, natural-language explanations, feature interaction charts |
| **XAI Learning Game** | Gamified module that teaches users to interpret model explanations and earn points |
| **Pipeline History** | Save, name, and revisit every training run stored in Supabase |
| **Dark / Light Mode** | Full theme support via `next-themes` |

---

## Tech Stack

### Frontend
- **Framework**: [Next.js 15](https://nextjs.org/) (App Router) + React 19
- **Language**: TypeScript
- **Styling**: Tailwind CSS + [shadcn/ui](https://ui.shadcn.com/) (Radix UI primitives)
- **Animations**: Framer Motion
- **Charts**: Chart.js (`react-chartjs-2`) + Recharts
- **Auth & Database**: [Supabase](https://supabase.com/)

### Backend
- **Framework**: Flask (Python)
- **ML**: scikit-learn, TPOT (AutoML)
- **Explainability**: SHAP
- **Data**: pandas, NumPy
- **Storage**: Supabase, joblib

---

## Project Structure

```
modelmate/
├── app/                        # Next.js App Router pages
│   ├── page.tsx                # Landing page
│   ├── dashboard/              # Main ML pipeline UI
│   ├── explainability/         # XAI dashboard
│   ├── datasets/               # Dataset management
│   ├── documentation/          # In-app documentation
│   ├── about/                  # About page
│   ├── settings/               # User settings
│   ├── auth/                   # Auth context
│   └── components/             # Page-level components
├── backend/
│   ├── app.py                  # Flask entry point
│   ├── routes/                 # API blueprints
│   │   ├── datasets.py
│   │   ├── preprocessing.py
│   │   ├── training.py
│   │   ├── automl.py
│   │   ├── pipelines.py
│   │   ├── chat.py
│   │   └── explain.py
│   └── requirements.txt
├── components/                 # Shared React components
├── services/                   # Frontend API service functions
├── hooks/                      # Custom React hooks
├── lib/                        # Utility functions
├── types/                      # TypeScript type definitions
├── supabase/                   # Supabase migrations & config
└── public/images/              # Landing page screenshots
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- Python 3.10+
- A [Supabase](https://supabase.com/) project

### 1. Clone the repository

```bash
git clone https://github.com/amromerdev/modelmate.git
cd modelmate
```

### 2. Backend setup

```bash
cd backend
pip install -r requirements.txt
```

Create a `.env` file inside `backend/`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
# Comma separated origins allowed to call the API (defaults to localhost:3000)
ALLOWED_ORIGINS=http://localhost:3000
```

Every `/api/*` route requires the caller's Supabase access token in an
`Authorization: Bearer <token>` header; the acting user is taken from that
token rather than from the request body.

Start the backend:

```bash
python app.py
# Set FLASK_DEBUG=1 only for local debugging: the Werkzeug debugger allows
# remote code execution and must stay off everywhere else.
# Server runs at http://localhost:5000
```

### 3. Frontend setup

From the project root:

```bash
npm install
```

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Start the dev server:

```bash
npm run dev
# App runs at http://localhost:3000
```

---

## ML Pipeline Walkthrough

1. **Select a Dataset** — Pick a pre-loaded industry dataset or upload a CSV.
2. **Preprocess** — The app automatically handles missing values, scales numerics, and encodes categoricals. A scatter plot (PCA) and feature importance chart are shown.
3. **Train** — Choose a model (e.g. Random Forest) and click Train. Learning curves are shown in real time.
4. **Evaluate** — Review accuracy, precision, recall, F1, confusion matrix, ROC curve, and feature importance.
5. **AutoML** *(optional)* — Run TPOT to automatically find the best model and compare top candidates.
6. **Explain** — Open the Explainability dashboard to see SHAP values, counterfactual explanations, and feature interactions. Earn XP points via the interactive learning game.
7. **Save** — Name and save the pipeline; all runs are stored in Supabase for later review.

---

## API Endpoints

The Flask backend exposes the following routes:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/datasets` | List available datasets |
| GET | `/api/datasets/preview` | Preview rows from a dataset file |
| GET | `/api/datasets/stats` | Descriptive statistics for a dataset |
| GET | `/api/datasets/visualizations` | Chart-ready visualisation data |
| POST | `/api/preprocess` | Preprocess a dataset |
| POST | `/api/train` | Train a model |
| POST | `/api/simple-train` | Simplified training route |
| POST | `/api/automl` | Run AutoML (TPOT) |
| POST | `/api/direct-automl` | Simplified AutoML route |
| GET/POST | `/api/pipelines` | Save and retrieve pipelines |
| POST | `/api/chat` | ML assistant chat |
| GET | `/api/explain` | SHAP and counterfactual explanations |
| GET | `/api/code-snippets/<type>` | Get Python code snippets |

---

## Supported Models

| Model | Classification | Regression |
|---|---|---|
| Random Forest | ✓ | ✓ |
| Decision Tree | ✓ | ✓ |
| Logistic Regression | ✓ | |
| Linear Regression | | ✓ |
| Support Vector Machine | ✓ | ✓ |
| K-Nearest Neighbors | ✓ | ✓ |
| Neural Network | ✓ | ✓ |

---

## Available Datasets

| Category | Dataset | Task Type |
|---|---|---|
| Finance | Stock Market Data | Time series |
| Finance | Credit Card Fraud | Classification |
| Retail | Customer Segmentation | Clustering |
| Retail | Sales Forecasting | Regression |
| Gaming | Player Churn Prediction | Classification |
| Gaming | Game Review Sentiment | NLP |
| Healthcare | Disease Prediction | Classification |
| Healthcare | Medical Images | Image classification |

---

## Environment Variables Reference

### Frontend (`.env.local`)

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key |
| `NEXT_PUBLIC_API_URL` | Backend API base URL |

### Backend (`.env`)

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-side only) |

---

## Troubleshooting

**"Session not found" error**
- Ensure preprocessing completed successfully before training.
- Check that your Supabase environment variables are correctly set.

**Explainability dashboard shows mock data**
- Verify the backend is running on port 5000.
- Access the dashboard with valid `pipelineId` and `sessionId` query params from a completed training run.

**Database connection errors**
- Confirm your Supabase project URL and keys are correct in both `.env` and `.env.local`.
- Check that your IP is allowed in Supabase's network restrictions.

---

## Running Tests

```bash
# Backend tests
cd backend
python -m pytest -xvs tests/

# Frontend
npm test
```

---

## License

This project was created as a Final Year Project (FYP) for academic submission. All rights reserved.

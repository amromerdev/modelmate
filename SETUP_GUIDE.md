# Model-Mate Setup Guide

This guide provides instructions for setting up and running the Model-Mate application after the integration fixes.

## Prerequisites
- Python 3.10+
- Node.js 16+
- Supabase account with proper configuration

## Environment Setup

### Backend Setup
1. Navigate to the backend directory:
   ```
   cd backend
   ```

2. Install dependencies:
   ```
   pip install -r requirements.txt
   ```

3. Set up environment variables:
   Create a `.env` file with the following variables:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   ALLOWED_ORIGINS=http://localhost:3000
   ```

4. Run the backend server:
   ```
   python app.py
   ```
   The server will start on http://localhost:5000

### Frontend Setup
1. Navigate to the root directory

2. Install dependencies:
   ```
   npm install
   ```

3. Set up environment variables:
   Create a `.env.local` file with the following variables:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   ```

4. Run the development server:
   ```
   npm run dev
   ```
   The application will be available at http://localhost:3000

## Using the Application

### Pipeline Process
1. **Dataset Selection**: Choose a dataset from the available options or upload your own
2. **Preprocessing**: Configure preprocessing options and run preprocessing
3. **Model Training**: Select a model and train it on the preprocessed data
4. **Evaluation**: View metrics and performance visualizations
5. **Explainability**: Explore model explanations through the explainability dashboard

### Key Features
- **Pipeline History**: View and manage your previous model training runs
- **Explainability Dashboard**: Understand how your models make decisions
- **Metrics Visualization**: Analyze model performance with interactive charts
- **AutoML**: Automatically find the best model for your dataset

## Troubleshooting

### Session Not Found Error
If you encounter a "Session not found" error:
1. Check that Supabase is properly configured
2. Ensure the preprocessing step completed successfully
3. Verify that the session ID is being passed correctly between steps

### Explainability Dashboard Issues
If the explainability dashboard shows mock data instead of real data:
1. Ensure the backend server is running
2. Check that you're accessing the dashboard with proper pipeline and session IDs
3. Verify that the model was trained successfully

### Database Connection Issues
If you have issues connecting to Supabase:
1. Verify your environment variables are set correctly
2. Check your Supabase project settings
3. Ensure your IP is allowed in Supabase's security settings

## Running Tests
To run the backend tests:
```
cd backend
python -m pytest -xvs tests/
```

To run the frontend tests:
```
npm test
```

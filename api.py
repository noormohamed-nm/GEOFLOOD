from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import joblib
import pandas as pd

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load model
model = joblib.load("Model/rain_model.pkl")

month_map = {
    "Jan":1,"Feb":2,"Mar":3,"Apr":4,
    "May":5,"Jun":6,"Jul":7,"Aug":8,
    "Sep":9,"Oct":10,"Nov":11,"Dec":12
}

@app.get("/predict")
def predict_rain(year: int, month: str):

    try:

        month_num = month_map.get(month)

        if month_num is None:
            return {"error": "Invalid month"}


        df = pd.DataFrame([[year, month_num]], columns=["Year", "Month_num"])


        prediction = model.predict(df)[0]

        return {
            "predicted_rainfall": round(float(prediction), 2)
        }

    except Exception as e:
        return {
            "error": str(e),
            "predicted_rainfall": None
        }
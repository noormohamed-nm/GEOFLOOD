import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error


def train_rainfall_model(csv_path, save_path):

    df = pd.read_csv(csv_path)

    df = df.dropna()

    # Convert month to number
    month_map = {
        "Jan":1,"Feb":2,"Mar":3,"Apr":4,
        "May":5,"Jun":6,"Jul":7,"Aug":8,
        "Sep":9,"Oct":10,"Nov":11,"Dec":12
    }

    df["Month_num"] = df["Month"].map(month_map)

    X = df[["Year","Month_num"]]
    y = df["Rainfall_mm"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    model = RandomForestRegressor(
        n_estimators=200,
        random_state=42
    )

    model.fit(X_train, y_train)

    pred = model.predict(X_test)

    error = mean_absolute_error(y_test, pred)

    print("Rainfall Prediction MAE:", error)

    joblib.dump(model, save_path)

    print("Model saved:", save_path)


def load_model(path):

    return joblib.load(path)


def predict_rainfall(model, year, month):

    df = pd.DataFrame({
        "Year":[year],
        "Month_num":[month]
    })

    return model.predict(df)[0]
import pandas as pd
import matplotlib.pyplot as plt

from Logic.FloodParameters import (
    predict_flood_batch_monthly
)

from Model.model import (
    train_rainfall_model,
    load_model,
    predict_rainfall
)



DATA_PATH = "Data/RainData.csv"
LABELED_PATH = "Data/Labeled_RainData.csv"
HYBRID_PATH = "Data/Hybrid_RainData.csv"
MODEL_PATH = "Model/rain_model.pkl"



def load_data(path):
    return pd.read_csv(path)




def label_flood_risk(df):
    df["flood_risk"] = predict_flood_batch_monthly(df["Rainfall_mm"])
    return df




def save_data(df, path):
    df.to_csv(path, index=False)
    print(f"✅ Dataset saved: {path}")




def plot_rainfall_trend(df):

    plt.figure()

    plt.plot(df.index, df["Rainfall_mm"])

    plt.xlabel("Time (Months)")
    plt.ylabel("Rainfall (mm)")
    plt.title("Monthly Rainfall Trend")

    plt.show()


def plot_rainfall_vs_risk(df):

    plt.figure()

    df.boxplot(column="Rainfall_mm", by="flood_risk")

    plt.xlabel("Flood Risk Level")
    plt.ylabel("Rainfall (mm)")
    plt.title("Rainfall Distribution by Flood Risk Level")

    plt.suptitle("")

    plt.show()




def main():

    print("🔹 Loading dataset...")
    df = load_data(DATA_PATH)

    print("🔹 Applying rule-based flood labeling...")
    df = label_flood_risk(df)

    print("\n📊 Flood Risk Distribution:")
    print(df["flood_risk"].value_counts())

    save_data(df, LABELED_PATH)



    print("\n🔹 Training Rainfall Prediction Model...")
    train_rainfall_model(DATA_PATH, MODEL_PATH)

    print("🔹 Loading trained rainfall model...")
    model = load_model(MODEL_PATH)



    print("\n🔹 Example Rainfall Prediction")

    predicted = predict_rainfall(model, 2026, 1)

    print(f"Predicted Rainfall for Jan 2026: {predicted:.2f} mm")

  

    df["hybrid_flood_risk"] = df["flood_risk"]

    save_data(df, HYBRID_PATH)



    print("\n🔹 Generating visualizations...")

    plot_rainfall_trend(df)

    plot_rainfall_vs_risk(df)

    print("\n✅ Pipeline completed successfully!")




if __name__ == "__main__":
    main()
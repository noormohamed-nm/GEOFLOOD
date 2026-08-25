import pandas as pd
import numpy as np



FLOOD_THRESHOLDS = {
    "safe_max": 200,
    "moderate_max": 800
}




def predict_flood_risk(rainfall_mm: float) -> str:
    """
    Predict flood risk based on rainfall in mm.
    Returns: 'Safe', 'Moderate Risk', or 'Severe Flood Risk'
    """

    if rainfall_mm < FLOOD_THRESHOLDS["safe_max"]:
        return "Safe"

    elif rainfall_mm < FLOOD_THRESHOLDS["moderate_max"]:
        return "Moderate Risk"

    else:
        return "Severe Flood Risk"




def predict_flood_batch_monthly(rainfall_series):
    """
    Accepts pandas Series of rainfall values.
    Returns pandas Series of risk labels.
    """

    bins = [
        0,
        FLOOD_THRESHOLDS["safe_max"],
        FLOOD_THRESHOLDS["moderate_max"],
        np.inf
    ]

    labels = ["Safe", "Moderate Risk", "Severe Flood Risk"]

    return pd.cut(
        rainfall_series,
        bins=bins,
        labels=labels,
        right=False
    )



def calculate_hybrid_rainfall(historical_avg: float, realtime_rain: float,
                              historical_weight: float = 0.7,
                              realtime_weight: float = 0.3) -> float:
    """
    Hybrid rainfall model:
    (Historical × 0.7) + (Realtime × 0.3)
    """

    return (historical_avg * historical_weight) + (realtime_rain * realtime_weight)
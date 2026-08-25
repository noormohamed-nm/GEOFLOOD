\# GeoFlood



GeoFlood is a flood prediction and risk assessment system developed as a final-year project. It combines historical rainfall data, machine learning-based rainfall prediction, rule-based flood-risk classification, real-time precipitation data, and a web-based geospatial interface.



The system helps visualize rainfall conditions and classify potential flood-risk levels using a combination of historical and real-time rainfall information.



\---



\## Features



\- Historical rainfall data analysis

\- Monthly rainfall prediction using Random Forest Regression

\- Rule-based flood-risk classification

\- Hybrid rainfall calculation using historical and real-time rainfall

\- Interactive Leaflet-based map interface

\- District-level rainfall and flood-risk visualization

\- Real-time precipitation data using Open-Meteo

\- FastAPI REST API for rainfall prediction

\- Rainfall and flood-risk visualizations using Matplotlib

\- Pre-trained rainfall prediction model



\---



\## How GeoFlood Works



```text

Historical Rainfall Data

&#x20;         │

&#x20;         ▼

&#x20;   Data Processing

&#x20;         │

&#x20;         ├──────────────────┐

&#x20;         ▼                  ▼

&#x20;Random Forest        Flood-Risk Rules

&#x20;Rainfall Model       (Safe / Moderate / Severe)

&#x20;         │

&#x20;         ▼

&#x20;Predicted Rainfall

&#x20;         │

&#x20;         ▼

&#x20;Real-Time Rainfall

&#x20;    (Open-Meteo)

&#x20;         │

&#x20;         ▼

&#x20;   Hybrid Rainfall

&#x20;(Historical 70% + Real-Time 30%)

&#x20;         │

&#x20;         ▼

&#x20;   Leaflet Web Map

```



\---



\## Machine Learning



GeoFlood uses a \*\*Random Forest Regressor\*\* to predict monthly rainfall.



\### Input Features



\- `Year`

\- `Month` (converted to a numerical value before being passed to the model)



\### Target



\- `Rainfall\_mm`



\### Model



`RandomForestRegressor` with:



\- `n\_estimators = 200`

\- `random\_state = 42`



The dataset is split 80/20 for training and testing, and evaluated using \*\*Mean Absolute Error (MAE)\*\*.



The trained model is saved with Joblib at `Model/rain\_model.pkl`.



\### Model Workflow



```text

Rainfall Dataset

&#x20;     │

&#x20;     ▼

Data Cleaning

&#x20;     │

&#x20;     ▼

Month → Numeric Month

&#x20;     │

&#x20;     ▼

Train/Test Split

&#x20;     │

&#x20;     ▼

Random Forest Regressor

&#x20;     │

&#x20;     ▼

Rainfall Prediction

&#x20;     │

&#x20;     ▼

MAE Evaluation

&#x20;     │

&#x20;     ▼

Saved Model

```



\---



\## Flood Risk Classification



GeoFlood classifies rainfall into three risk levels using predefined thresholds:



| Rainfall     | Risk Level          |

|--------------|----------------------|

| < 200 mm     | Safe                 |

| 200–799 mm   | Moderate Risk        |

| ≥ 800 mm     | Severe Flood Risk    |



The classification logic is implemented in `Logic/FloodParameters.py` and applied across rainfall data using Pandas.



\---



\## Hybrid Rainfall Model



GeoFlood combines historical rainfall with real-time rainfall using:



```

Hybrid Rainfall = (Historical Rainfall × 0.7) + (Real-Time Rainfall × 0.3)

```



This blends long-term historical patterns with current precipitation conditions. Implemented in `Logic/FloodParameters.py`.



\---



\## Real-Time Weather Data



The frontend uses the \*\*Open-Meteo API\*\* to fetch precipitation information, which feeds into the hybrid rainfall calculation.



\---



\## Web Interface



Located in `UI(frontend)/`:



\- `index.html`

\- `script.js`

\- `style.css`



\*\*Frontend technologies:\*\* HTML, CSS, JavaScript, Leaflet



Provides an interactive map for visualizing geographical rainfall and flood-risk information.



\---



\## REST API



GeoFlood provides a REST API using FastAPI.



\*\*Endpoint:\*\* `GET /predict`



| Parameter | Type    | Description             |

|-----------|---------|--------------------------|

| `year`    | integer | Year for prediction      |

| `month`   | string  | Month abbreviation       |



\*\*Example request:\*\*



```

/predict?year=2026\&month=Jan

```



\*\*Example response:\*\*



```json

{

&#x20; "predicted\_rainfall": 123.45

}

```



The API loads the trained model from `Model/rain\_model.pkl`.



Once the FastAPI server is running, interactive API docs (with the full OpenAPI spec) are available at:



```

http://127.0.0.1:8000/docs

```



\---



\## Technology Stack



| Category            | Tools / Libraries                          |

|---------------------|---------------------------------------------|

| Programming Languages | Python, JavaScript, HTML, CSS             |

| Backend              | FastAPI, Uvicorn                           |

| Machine Learning     | Scikit-learn, Random Forest Regression     |

| Data Processing      | Pandas, NumPy                              |

| Model Persistence    | Joblib                                     |

| Visualization        | Matplotlib, Leaflet                        |

| External Data        | Open-Meteo API                             |



\---



\## Project Structure



```

GEOFLOOD/

│

├── Data/

│   ├── RainData.Csv

│   ├── Labeled\_RainData.Csv

│   └── Hybrid\_RainData.csv

│

├── Logic/

│   ├── FloodParameters.py

│   └── \_\_init\_\_.py

│

├── Model/

│   ├── model.py

│   └── rain\_model.pkl

│

├── UI(frontend)/

│   ├── index.html

│   ├── script.js

│   └── style.css

│

├── api.py

├── main.py

├── requirements.txt

└── .gitignore

```



\---



\## Important Files



\- \*\*`main.py`\*\* — Offline data-processing and ML pipeline. Loads rainfall data, applies flood-risk classification, saves processed datasets, trains the rainfall prediction model, loads the trained model, performs rainfall prediction, and generates rainfall/risk visualizations.

\- \*\*`api.py`\*\* — FastAPI service for rainfall prediction.

\- \*\*`Model/model.py`\*\* — Random Forest rainfall model training, loading, and prediction functions.

\- \*\*`Logic/FloodParameters.py`\*\* — Flood-risk thresholds, flood-risk classification, batch rainfall classification, and hybrid rainfall calculation.

\- \*\*`UI(frontend)/`\*\* — Browser-based geospatial interface.



\---



\## Installation



\### 1. Clone the repository



```bash

git clone https://github.com/noormohamed-nm/GEOFLOOD.git

cd GEOFLOOD

```



\### 2. Create a virtual environment



```bash

python -m venv venv

```



Activate it on Windows:



```bash

venv\\Scripts\\activate

```



\### 3. Install dependencies



```bash

pip install -r requirements.txt

```



Main dependencies:



\- pandas

\- numpy

\- matplotlib

\- scikit-learn

\- joblib

\- fastapi

\- uvicorn



\---



\## Running the Backend



```bash

uvicorn api:app --reload

```



The API will be available at `http://127.0.0.1:8000`, with interactive docs at `http://127.0.0.1:8000/docs`.



\---



\## Running the Frontend



The frontend files are located inside `UI(frontend)/`, with `index.html` as the main entry point. It communicates with the backend API via JavaScript to retrieve real-time precipitation information.



For local development, serve the frontend with a local HTTP server rather than `file://` URLs:



```bash

python -m http.server 5500 --directory "UI(frontend)"

```



Then open `http://127.0.0.1:5500`.



\---



\## Data Pipeline



GeoFlood works with historical rainfall data stored in `Data/RainData.Csv`. The processing pipeline produces:



\- `Data/Labeled\_RainData.Csv`

\- `Data/Hybrid\_RainData.csv`



Run the pipeline with:



```bash

python main.py

```



This also generates rainfall and flood-risk visualizations using Matplotlib.



\---



\## Visualizations



The project generates visualizations including:



\- Monthly rainfall trends

\- Rainfall distribution by flood-risk category



These are produced by the processing pipeline in `main.py`.



\---



\## Current Limitations



GeoFlood is an academic/final-year project and is not intended to be presented as a production-grade flood warning system.



\- Rainfall prediction uses only `Year` and `Month` as model features.

\- Flood-risk classification relies on predefined rainfall thresholds.

\- Prediction accuracy depends on the historical dataset used for training.

\- The current API exposes a single, simple rainfall prediction endpoint.

\- Production deployment would require additional API security and configuration.

\- More environmental and geographical features could improve location-specific prediction.



\---



\## Future Improvements



\- Add more geographical and environmental features

\- Improve location-specific rainfall prediction

\- Expand historical datasets

\- Evaluate additional machine-learning algorithms

\- Improve model evaluation and validation

\- Add more detailed flood-risk indicators

\- Improve production API security

\- Add authentication and rate limiting

\- Deploy the backend and frontend as production services

\- Add more advanced geospatial analysis



\---



\## Screenshots



\*Project screenshots can be added here to demonstrate the user interface and geospatial visualization.\*



Additional project presentation material is also included in the repository.



\---



\## Project Purpose



GeoFlood was developed as a final-year project to explore how machine learning, rainfall data, rule-based risk classification, real-time precipitation information, and geospatial visualization can be combined into a flood-risk assessment system.



The project demonstrates practical experience with:



\- Machine learning

\- Data processing

\- REST APIs

\- Frontend development

\- Geospatial visualization

\- Python application architecture

\- Integrating external APIs



\---



\## Author



\*\*Noor Mohamed\*\*

Computer Science Engineering Graduate



GitHub: \[https://github.com/noormohamed-nm](https://github.com/noormohamed-nm)


from fastapi import FastAPI, File, UploadFile
import uvicorn
import numpy as np
from io import BytesIO
from PIL import Image 
import requests  # Required to send data to TensorFlow Serving
import os
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins (adjust for production)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# TensorFlow Serving endpoint
# 'potatoes_model' must match the 'name' in your model.config
ENDPOINT = "http://localhost:8501/v1/models/potatoes_model:predict"

class_names = ["Early Blight", "Late Blight", "Healthy"]

@app.get("/ping")
async def ping():
    return "FastAPI Client is Ready"

def read_imagefile(data) -> np.ndarray:
    image = Image.open(BytesIO(data)).convert("RGB")
    image = image.resize((224, 224)) 
    return np.array(image)

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    # 1. Preprocess locally
    image = read_imagefile(await file.read())
    # Normalize and add batch dimension
    img_batch = np.expand_dims(image, 0).astype(np.float32) / 255.0

    # 2. Prepare payload for TF Serving
    payload = {
        "instances": img_batch.tolist()
    }

    # 3. Send request to the dedicated model server
    response = requests.post(ENDPOINT, json=payload)
    
    # 4. Parse response
    # TFS returns results in a 'predictions' key
    predictions = response.json()['predictions'][0]

    predicted_class = class_names[np.argmax(predictions)]
    confidence = float(np.max(predictions))

    return {
        "class": predicted_class,
        "confidence": confidence
    }

if __name__=="__main__":
    # Port 8001 avoids conflict with TF Serving on 8501
    uvicorn.run(app, host='localhost', port=8001)

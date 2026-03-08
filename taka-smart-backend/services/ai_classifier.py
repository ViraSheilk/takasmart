import requests
import base64

ROBOFLOW_API_KEY = "PeUN3YwcJjKwXl7iJdaL"
MODEL_ID = "waste-classification-awlni-g1vbn/1"
API_URL = "https://serverless.roboflow.com"


def classify_image(image_path):
    try:
        with open(image_path, "rb") as image_file:
            encoded_image = base64.b64encode(image_file.read()).decode("utf-8")

        response = requests.post(
            f"{API_URL}/{MODEL_ID}?api_key={ROBOFLOW_API_KEY}",
            data=encoded_image,
            headers={
                "Content-Type": "application/x-www-form-urlencoded"
            }
        )

        print("Status Code:", response.status_code)
        print("Raw Response:", response.text)

        result = response.json()

        if "predictions" in result and isinstance(result["predictions"], dict):
            predictions = result["predictions"]

            # Get class with highest confidence
            best_class = max(
                predictions, key=lambda x: predictions[x]["confidence"])
            best_confidence = predictions[best_class]["confidence"] * 100

            return best_class, round(best_confidence, 2)

        return "Unknown", 0.0

    except Exception as e:
        print("Roboflow Exception:", e)
        return "Error", 0.0

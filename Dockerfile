FROM python:3.9-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Ensure we use the latest build in static/
# (Assumes npm run build was run locally and files are in static/)

EXPOSE 8080

CMD ["python", "main.py"]

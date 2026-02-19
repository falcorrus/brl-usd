# Rub-USDT & Global Currency Dashboard

Инструмент для мониторинга курса USDT/RUB (через BestChange) и других валют (BRL, ARS, EUR, GBP) с графиками и конвертером.

![Dashboard Preview](!Docs/screenshots/dashboard.png)

[![Deploy to Cloud Run](https://deploy.cloud.google.com/networks/google-cloud-platform/images/deploy-to-cloud-run.svg)](https://brl-ars-880693825887.us-west1.run.app)

## 🚀 Основные возможности
- **RUB (USDT):** Автоматический скрапинг курса с [BestChange](https://www.bestchange.com/) (5-й обменник в списке).
- **Dashboard:** Актуальные курсы валют и графики за последние 30 дней.
- **Архитектура:** Единый контейнер (Python Flask + React SPA) — нет проблем с CORS и синхронизацией версий.
- **Дизайн:** Современный интерфейс на Tailwind CSS v4.

## 🛠 Технологический стек
- **Backend:** Python 3.9, Flask (раздача статики и API).
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4.
- **Deployment:** Google Cloud Run.

---

## 💻 Локальный запуск

### 1. Подготовка бэкенда
```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 2. Сборка фронтенда
```bash
cd frontend
npm install
npm run build
cd ..
# Копируем билд в папку статики (уже сделано в основном процессе деплоя)
rm -rf static/* && cp -r frontend/dist/* static/
```

### 3. Запуск приложения
```bash
python3 main.py
```
Приложение будет доступно по адресу: `http://localhost:8080`

---

## 🚢 Деплой в Google Cloud Run

Для развертывания используется `Dockerfile` в корне проекта.

```bash
gcloud run deploy brl-ars 
  --source=. 
  --region=us-west1 
  --project=brl-usd 
  --allow-unauthenticated
```

---

## 📂 Структура проекта
- `main.py` — Основной сервер Flask (API + раздача статики).
- `frontend/` — Исходный код React-приложения.
- `static/` — Скомпилированный фронтенд, готовый к раздаче сервером.
- `!Docs/` — Подробная документация по архитектуре, источникам данных и затратам.

## 🔗 Ссылки
- **Live Demo:** [https://brl-ars-880693825887.us-west1.run.app](https://brl-ars-880693825887.us-west1.run.app)
- **GitHub:** [https://github.com/falcorrus/brl-usd](https://github.com/falcorrus/brl-usd)

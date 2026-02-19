# Инструкция по Развертыванию (Deployment) v3

## Предварительные требования
*   Установленный `gcloud CLI`.
*   Авторизация: `gcloud auth login`.
*   Доступ к проекту `brl-usd`.

## 🚀 Основной метод (Cloud Run - Unified)

Это рекомендуемый метод для развертывания всего приложения целиком. Команда выполняется из **корневой** папки проекта.

```bash
# 1. Собираем фронтенд
cd frontend && npm install && npm run build && cd ..

# 2. Обновляем статику
rm -rf static/* && cp -r frontend/dist/* static/

# 3. Деплоим в Cloud Run
gcloud run deploy brl-ars \
  --source=. \
  --region=us-west1 \
  --project=brl-usd \
  --allow-unauthenticated
```

---

## 🏗 Альтернативный метод (Legacy - Cloud Function)

Если вам нужен только API для получения курса RUB (без интерфейса), вы можете развернуть только функцию.

```bash
gcloud functions deploy getExchangeRubFunction \
  --gen2 \
  --region=us-central1 \
  --runtime=python39 \
  --source=. \
  --entry-point=main \
  --trigger-http \
  --allow-unauthenticated \
  --project=python-scripts-473019
```

---

## Troubleshooting (Решение проблем)

### Проблема: Дизайн не отображается
**Причина**: Tailwind не скомпилировался или старый CSS застрял в кэше.
**Решение**: Убедитесь, что `npm run build` прошел без ошибок, и выполните жесткую перезагрузку в браузере (Ctrl+F5).

### Проблема: Ошибка 404 на главной
**Причина**: Папка `static/` пуста или в `main.py` неверно указан `static_folder`.
**Решение**: Проверьте наличие `index.html` в папке `static` на сервере.

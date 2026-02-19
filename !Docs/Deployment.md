# Инструкция по Развертыванию (Deployment)

## Предварительные требования
*   Установленный `gcloud CLI`.
*   Авторизация: `gcloud auth login`.
*   Доступ к проектам `python-scripts-473019` (Backend) и `brl-usd` (Frontend).

## 1. Развертывание Бэкенда (Cloud Function)

Команда выполняется из корневой папки проекта (где лежит `main.py`).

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

*   **Проверка**: Выполните `curl` к URL функции, чтобы убедиться, что она возвращает JSON.

## 2. Развертывание Фронтенда (Cloud Run)

Команда выполняется из корневой папки, указывая источник как `frontend` (или зайдите в папку `frontend`).

**Важно**: Если сервис был создан через AI Studio, убедитесь, что отключены старые Volume Mounts (см. Troubleshooting).

```bash
gcloud run deploy brl-ars \
  --source=frontend \
  --region=us-west1 \
  --project=brl-usd \
  --allow-unauthenticated
```

## Troubleshooting (Решение проблем)

### Проблема: Сайт не обновляется после деплоя
**Причина**: Cloud Run может монтировать старую версию кода из Google Cloud Storage как внешний диск (Volume), перекрывая новый контейнер.
**Решение**: Очистить volumes.

```bash
gcloud run services update brl-ars \
  --region=us-west1 \
  --project=brl-usd \
  --clear-volume-mounts \
  --clear-volumes
```

### Проблема: Ошибка с курсом RUB (NaN или ошибка парсинга)
**Причина**: Бэкенд начал возвращать JSON, а старый фронтенд ждал число (или наоборот), либо кэширование.
**Решение**:
1. Убедиться, что обновлены **оба** компонента (и фронт, и бэк).
2. Во фронтенде добавить параметр для сброса кэша (например, `?v=2`) к URL бэкенда.

```
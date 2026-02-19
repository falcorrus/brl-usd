# Источники Данных (Data Sources)

## 1. RUB (Российский Рубль)
*   **Источник**: [BestChange.com](https://www.bestchange.com/tether-trc20-to-tinkoff.html)
*   **Метод**: Веб-скрейпинг (Web Scraping).
*   **Детали**: Берется курс обмена USDT (TRC20) -> Tinkoff RUB. Скрипт выбирает 5-ю позицию в списке обменников для фильтрации "накрученных" курсов.
*   **Реализация**: Python Backend.

## 2. BRL (Бразильский Реал)
*   **Источник**: [Frankfurter API](https://api.frankfurter.app)
*   **API**: `https://api.frankfurter.app/latest?from=USD&to=BRL`
*   **Реализация**: Прямой запрос с фронтенда.

## 3. EUR (Евро) и GBP (Британский Фунт)
*   **Источник**: [Frankfurter API](https://api.frankfurter.app)
*   **API**:
    *   `https://api.frankfurter.app/latest?from=USD&to=EUR`
    *   `https://api.frankfurter.app/latest?from=USD&to=GBP`
*   **Реализация**: Прямой запрос с фронтенда.

## 4. ARS (Аргентинское Песо)
*   **Конвертер**: [Criptoya API](https://criptoya.com/api/usdt/ars). Используется курс `totalBid` от биржи Belo.
*   **График**: [Bluelytics API](https://api.bluelytics.com.ar/v2/evolution.json). Используется курс `Blue Dollar`.
*   **Реализация**: Прямой запрос с фронтенда.

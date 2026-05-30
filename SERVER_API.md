# ChozAI Server API Documentation

## Обзор

ChozAI поддерживает опциональную синхронизацию данных с сервером для хранения чатов, настроек и пресетов в облаке.

## Эндпоинты API

### 1. Синхронизация данных на сервер

**POST** `/api/chozai/sync`

Сохраняет данные пользователя на сервер.

**Headers:**
```
Authorization: Bearer {user_token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "data": {
    "version": "1.0.0",
    "exportDate": "2026-05-29T10:00:00.000Z",
    "settings": {
      "provider": "gemini",
      "apiKey": "encrypted_or_hashed",
      "model": "gemini-2.0-flash-exp",
      "memoryMode": false
    },
    "chats": [
      {
        "id": "1234567890",
        "name": "Chat name",
        "messages": [...],
        "createdAt": "2026-05-29T10:00:00.000Z",
        "updatedAt": "2026-05-29T10:00:00.000Z"
      }
    ],
    "presets": [
      {
        "id": "preset_id",
        "name": "Preset name",
        "provider": "gemini",
        "apiKey": "encrypted_or_hashed",
        "model": "model-name"
      }
    ]
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Data synced successfully",
  "timestamp": "2026-05-29T10:00:00.000Z"
}
```

---

### 2. Загрузка данных с сервера

**GET** `/api/chozai/load?email={email}`

Загружает сохраненные данные пользователя с сервера.

**Headers:**
```
Authorization: Bearer {user_token}
```

**Response:**
```json
{
  "version": "1.0.0",
  "exportDate": "2026-05-29T10:00:00.000Z",
  "settings": {...},
  "chats": [...],
  "presets": [...]
}
```

---

### 3. Получение статистики использования (для ChozAI+)

**GET** `/api/chozai/usage-stats?email={email}`

Возвращает статистику использования API для отображения расхода.

**Headers:**
```
Authorization: Bearer {user_token}
```

**Response:**
```json
{
  "totalRequests": 150,
  "totalTokens": 45000,
  "totalCost": 0.15,
  "currentMonth": {
    "requests": 50,
    "tokens": 15000,
    "cost": 0.05
  },
  "byProvider": {
    "openrouter": {
      "requests": 30,
      "tokens": 10000,
      "cost": 0.03
    },
    "gemini": {
      "requests": 20,
      "tokens": 5000,
      "cost": 0.02
    }
  }
}
```

---

## Безопасность

1. **API ключи**: Должны храниться в зашифрованном виде на сервере
2. **Токены доступа**: JWT токены с истечением срока действия
3. **HTTPS**: Обязательное использование HTTPS для всех запросов
4. **Rate limiting**: Ограничение количества запросов (например, 60 запросов в минуту)

---

## Модель монетизации ChozAI

### Бесплатный план
- Использование собственных API ключей от провайдеров
- Локальное хранение данных
- Все базовые функции

### ChozAI+ ($5/месяц или 500₽/месяц)
**Преимущества:**
1. ✅ Синхронизация с облаком (автоматическое резервное копирование)
2. ✅ Пополнение баланса OpenRouter через ChozAI с выгодным курсом:
   - Без подписки: 110₽ за $1 на OpenRouter
   - С подпиской ChozAI+: 100₽ за $1 на OpenRouter
3. ✅ Приоритетная поддержка
4. ✅ Расширенная статистика использования (графики, история)
5. ✅ Экспорт истории чатов в PDF/Markdown
6. ✅ Темы оформления (дополнительные темы интерфейса)
7. ✅ Возможность создавать группы чатов/папки

### Эндпоинт для пополнения баланса

**POST** `/api/chozai/topup-request`

Создает запрос на пополнение баланса OpenRouter через ChozAI.

**Request:**
```json
{
  "email": "user@example.com",
  "amount_rub": 1000,
  "openrouter_account": "user_openrouter_email@example.com"
}
```

**Response:**
```json
{
  "payment_url": "https://payment-gateway.com/pay/xyz123",
  "amount_rub": 1000,
  "amount_usd": 10.0,
  "exchange_rate": 100,
  "request_id": "topup_123456",
  "expires_at": "2026-05-30T10:00:00.000Z"
}
```

После оплаты админ ChozAI вручную пополняет баланс OpenRouter пользователя.

---

## Примеры интеграции

### JavaScript/TypeScript
```typescript
// Синхронизация
const syncData = async (token: string, email: string, data: any) => {
  const response = await fetch('https://your-server.com/api/chozai/sync', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ email, data })
  });
  
  return response.json();
};

// Загрузка
const loadData = async (token: string, email: string) => {
  const response = await fetch(
    `https://your-server.com/api/chozai/load?email=${email}`,
    {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    }
  );
  
  return response.json();
};
```

---

## База данных (рекомендуемая схема)

```sql
-- Таблица пользователей
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  token VARCHAR(512) NOT NULL,
  subscription_tier VARCHAR(50) DEFAULT 'free',
  subscription_expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Таблица синхронизированных данных
CREATE TABLE user_data (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  data JSONB NOT NULL,
  version VARCHAR(50) NOT NULL,
  synced_at TIMESTAMP DEFAULT NOW()
);

-- Таблица статистики использования
CREATE TABLE usage_stats (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  provider VARCHAR(50) NOT NULL,
  requests INTEGER DEFAULT 0,
  tokens INTEGER DEFAULT 0,
  cost DECIMAL(10, 4) DEFAULT 0,
  month VARCHAR(7) NOT NULL, -- YYYY-MM
  created_at TIMESTAMP DEFAULT NOW()
);

-- Таблица запросов на пополнение
CREATE TABLE topup_requests (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  amount_rub DECIMAL(10, 2) NOT NULL,
  amount_usd DECIMAL(10, 2) NOT NULL,
  exchange_rate DECIMAL(10, 2) NOT NULL,
  openrouter_account VARCHAR(255) NOT NULL,
  payment_url TEXT,
  status VARCHAR(50) DEFAULT 'pending', -- pending, paid, completed, cancelled
  created_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP
);
```

---

## Дальнейшие улучшения

1. **Webhook** для автоматического подтверждения оплаты
2. **API для отслеживания расхода** в реальном времени
3. **Автоматическое пополнение** (когда баланс опускается ниже порога)
4. **Групповые тарифы** для команд/организаций

# Последние исправления ChozAI

## 🔥 Критические исправления (май 2026)

### ✅ Исправлена ошибка с null content в OpenRouter Image Generation

**Проблема:**
```
❌ Unexpected content format: null
```
Модель `grok-imagine-image-quality` возвращала `null` в поле `content`, что приводило к краху парсера.

**Решение:**
Добавлена полная обработка `null`/`undefined` content:
- Проверка `message.image_url` напрямую в объекте сообщения
- Проверка массива `data.data[]` для моделей, возвращающих изображения там
- Graceful fallback с понятным сообщением об ошибке
- Теперь поддерживаются все форматы ответов OpenRouter

**Поддерживаемые форматы:**
1. `message.content = [{ type: 'image_url', image_url: { url: '...' } }]` - multimodal array
2. `message.content = "![](url)"` - markdown изображения
3. `message.content = "https://..."` - bare URLs
4. `message.content = null` + `message.image_url` - прямая ссылка
5. `message.content = null` + `data.data = [{ url: '...' }]` - альтернативный формат
6. `message.content = null` без изображений - понятная ошибка

### 💎 Обновлён ChozAI+ с новой системой цен

**Изменения:**

#### Убраны бонусы
Старая система (с бонусами):
- 100₽ → $1.20
- 500₽ → $6.50 (+8%)
- 1000₽ → $13.50 (+15%)

Новая система (чистый курс):
- **Обычный курс: 110₽ = $1**
- **С подпиской ChozAI+: 100₽ = $1** (экономия 10₽ с каждого доллара)

#### Добавлена инструкция по оплате
При нажатии на кнопку "Оплатить" открывается пошаговая инструкция:

1. Перейти на OpenRouter и войти в аккаунт
2. Нажать "Add Credits"
3. **Выбрать "Use Crypto"**
4. Нажать "Оплатить"
5. **Скопировать ссылку на страницу оплаты**
6. Выполнить перевод на карту: `2200 7012 0696 2265`
7. Отправить скриншот + ссылку на `support@chozai.app`
8. Ожидать обработки до 24 часов

#### Улучшена адаптивность
- Модальное окно теперь с `max-h-[90vh]` и скроллом
- Компактная вёрстка для мобильных устройств
- Все элементы помещаются на экран

### 📱 Полная мобильная адаптивность

**Что работает:**
- ✅ Сайдбар чатов скрывается на мобильных по умолчанию
- ✅ Hamburger меню для переключения
- ✅ Backdrop overlay с автозакрытием
- ✅ Settings и Account в полный экран на мобильных
- ✅ ChozAI+ FAB кнопка адаптирована
- ✅ Все модальные окна скроллятся

**Брейкпоинты:**
- Mobile: `< 768px` - абсолютное позиционирование сайдбаров
- Desktop: `>= 768px` - относительное позиционирование

## 🐛 Известные проблемы и решения

### Списываются кредиты в Dry Run режиме

**Причина:** 
Не все модели OpenRouter поддерживают заголовок `X-Dry-Run: true`

**Решение:**
Включите Dry Run в настройках перед тестированием. Если модель не поддерживает - используйте бесплатные модели:
- `deepseek/deepseek-chat-v3-free`
- `google/gemini-2.0-flash-exp:free`
- `meta-llama/llama-3.3-70b-instruct:free`

### Failed to Fetch ошибки

**Возможные причины:**
1. **CORS** - некоторые API блокируют браузерные запросы
2. **Блокировщики рекламы** - могут блокировать API запросы
3. **VPN/Proxy** - могут вызывать таймауты
4. **Неверный API ключ** - проверьте ключ в настройках

**Решения:**
- Отключите блокировщики рекламы для ChozAI
- Проверьте консоль браузера (F12) для деталей
- Используйте приватное окно браузера
- Проверьте, что API ключ активен

### Модель не поддерживает генерацию изображений

**Ошибка:**
```
"No endpoints found that support the requested output modalities: image, text"
```

**Решение:**
Убедитесь, что используете модель для генерации изображений:
- `x-ai/grok-vision-beta` (НЕ grok-imagine)
- `openai/dall-e-3`
- Любая модель с "image" или "vision" в названии

**Для OpenRouter:**
Ищите модели через поиск "image" на https://openrouter.ai/models

## 📊 Структура ChozAI+

```
ChozAI+ (59₽/мес)
├── Облачная синхронизация
├── Доступ с любого устройства
├── Приоритетная поддержка
├── Расширенная память AI
└── Выгодный курс пополнения (100₽ = $1 vs 110₽ = $1)
```

## 🔧 Технические детали

### Обработка null content

```typescript
if (message.content === null || message.content === undefined) {
  console.log('⚠️ Content is null/undefined, checking for image in other fields...');
  
  // Check direct image_url
  if (message.image_url) {
    return { content: '', images: [message.image_url] };
  }
  
  // Check data.data array
  if (data.data && Array.isArray(data.data)) {
    const imageUrls = data.data
      .map((item: any) => item.url || item.image_url)
      .filter(Boolean);
    if (imageUrls.length > 0) {
      return { content: '', images: imageUrls };
    }
  }

  throw new Error('Модель не вернула изображение');
}
```

### ChozAI+ Modal Structure

```tsx
<div className="max-h-[90vh] flex flex-col">
  <header>...</header>
  <div className="overflow-y-auto flex-1">
    {/* Scrollable content */}
  </div>
</div>
```

### Mobile Responsive Pattern

```tsx
// Chat sidebar
className="w-64 md:w-72 lg:w-80 absolute md:relative z-30"

// Settings panel  
className="w-full md:w-96 absolute md:relative z-30"

// Backdrop
className="fixed inset-0 bg-black/50 z-20 md:hidden"
```

## 🚀 Что дальше

- [ ] Реализовать серверную обработку платежей
- [ ] Добавить автоматическое обновление баланса OpenRouter
- [ ] Реализовать облачную синхронизацию (см. SERVER_API.md)
- [ ] Добавить историю платежей
- [ ] Push уведомления о зачислении средств
- [ ] Реферальная программа

## 📞 Поддержка

Если у вас проблемы:
1. Проверьте консоль браузера (F12)
2. Включите Dry Run для тестирования
3. Используйте бесплатные модели
4. Напишите на support@chozai.app с деталями ошибки

---

**Последнее обновление:** 29 мая 2026
**Версия:** 1.2.0

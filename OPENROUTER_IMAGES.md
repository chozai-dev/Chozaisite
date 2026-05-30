# OpenRouter Image Generation Guide

## Важно! 🔥

OpenRouter НЕ использует эндпоинт `/v1/images/generations` как стандартный OpenAI API!

Вместо этого OpenRouter обрабатывает генерацию изображений через **единый мультимодальный эндпоинт** `/v1/chat/completions` с **обязательным параметром** `"modalities": ["image", "text"]`.

## Правильный способ

### Эндпоинт
```
POST https://openrouter.ai/api/v1/chat/completions
```

### Обязательные заголовки
```javascript
{
  'Authorization': 'Bearer YOUR_API_KEY',
  'Content-Type': 'application/json',
  'HTTP-Referer': 'https://your-app.com',
  'X-Title': 'YourAppName'
}
```

### Обязательный параметр в теле запроса
```javascript
{
  "model": "black-forest-labs/flux-pro",
  "messages": [
    {
      "role": "user",
      "content": "A beautiful sunset over mountains"
    }
  ],
  "modalities": ["image", "text"]  // ← КРИТИЧЕСКИ ВАЖНО!
}
```

## Примеры кода

### JavaScript/TypeScript
```typescript
async function generateImage(apiKey: string, prompt: string, model: string) {
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': window.location.origin,
      'X-Title': 'MyApp',
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
      modalities: ['image', 'text'], // Обязательно!
    })
  });

  const data = await response.json();
  
  // Ответ приходит в виде массива content
  const message = data.choices[0].message;
  
  if (Array.isArray(message.content)) {
    const images = message.content
      .filter(part => part.type === 'image_url')
      .map(part => part.image_url?.url || part.url);
    
    return images;
  }
  
  throw new Error('No images in response');
}
```

### Python
```python
import requests

def generate_image(api_key: str, prompt: str, model: str):
    response = requests.post(
        'https://openrouter.ai/api/v1/chat/completions',
        headers={
            'Authorization': f'Bearer {api_key}',
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://your-app.com',
            'X-Title': 'MyApp',
        },
        json={
            'model': model,
            'messages': [{'role': 'user', 'content': prompt}],
            'modalities': ['image', 'text'],  # Обязательно!
        }
    )
    
    data = response.json()
    message = data['choices'][0]['message']
    
    if isinstance(message['content'], list):
        images = [
            part.get('image_url', {}).get('url') or part.get('url')
            for part in message['content']
            if part.get('type') == 'image_url'
        ]
        return images
    
    raise Exception('No images in response')
```

## Формат ответа

### Успешный ответ
```json
{
  "choices": [
    {
      "message": {
        "role": "assistant",
        "content": [
          {
            "type": "text",
            "text": "Here's your image:"
          },
          {
            "type": "image_url",
            "image_url": {
              "url": "https://cdn.openrouter.ai/generated/image123.png"
            }
          }
        ]
      }
    }
  ]
}
```

### Альтернативный формат (некоторые модели)
```json
{
  "choices": [
    {
      "message": {
        "role": "assistant",
        "content": [
          {
            "type": "image_url",
            "url": "https://cdn.openrouter.ai/generated/image123.png"
          }
        ]
      }
    }
  ]
}
```

## Режим тестирования (Dry Run)

Для проверки запроса без траты кредитов добавьте заголовок:

```javascript
headers: {
  'X-Dry-Run': 'true',
  // ... остальные заголовки
}
```

При этом:
- ✅ Запрос проверяется на валидность
- ✅ Возвращается успешный ответ
- ❌ Изображение НЕ генерируется
- ❌ Кредиты НЕ списываются

**Используйте Dry Run для:**
- Проверки правильности API ключа
- Тестирования формата запроса
- Отладки приложения

## Рекомендуемые модели

| Модель | Качество | Скорость | Цена |
|--------|----------|----------|------|
| `black-forest-labs/flux-pro` | ⭐⭐⭐⭐⭐ | Средняя | $$ |
| `black-forest-labs/flux.2-pro` | ⭐⭐⭐⭐⭐ | Быстрая | $$$ |
| `openai/dall-e-3` | ⭐⭐⭐⭐ | Быстрая | $$$ |
| `stability-ai/stable-diffusion-xl` | ⭐⭐⭐ | Быстрая | $ |

Полный список: https://openrouter.ai/models?order=newest&q=image

## Типичные ошибки

### ❌ Неправильно
```javascript
// НЕ используйте /v1/images/generations
fetch('https://openrouter.ai/api/v1/images/generations', {
  body: JSON.stringify({ model, prompt })
})

// НЕ забывайте modalities
fetch('https://openrouter.ai/api/v1/chat/completions', {
  body: JSON.stringify({
    model,
    messages: [{ role: 'user', content: prompt }]
    // Отсутствует modalities!
  })
})
```

### ✅ Правильно
```javascript
fetch('https://openrouter.ai/api/v1/chat/completions', {
  headers: {
    'Authorization': `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
    'HTTP-Referer': window.location.origin,
  },
  body: JSON.stringify({
    model,
    messages: [{ role: 'user', content: prompt }],
    modalities: ['image', 'text']  // ← Обязательно!
  })
})
```

## Отладка

### Логирование запроса
```javascript
console.log('📤 Request:', {
  model,
  prompt: prompt.slice(0, 50),
  modalities: ['image', 'text']
});
```

### Логирование ответа
```javascript
const data = await response.json();
console.log('📥 Response:', data);

const content = data.choices[0].message.content;
console.log('📋 Content type:', Array.isArray(content) ? 'array' : typeof content);

if (Array.isArray(content)) {
  content.forEach((part, i) => {
    console.log(`  Part ${i}:`, part.type, part);
  });
}
```

## Дополнительные параметры

### Размер изображения (если поддерживается моделью)
```javascript
{
  "model": "openai/dall-e-3",
  "messages": [...],
  "modalities": ["image", "text"],
  "size": "1024x1024"  // опционально
}
```

### Количество изображений (если поддерживается)
```javascript
{
  "model": "stability-ai/stable-diffusion-xl",
  "messages": [...],
  "modalities": ["image", "text"],
  "n": 2  // сгенерировать 2 изображения
}
```

### Стиль (DALL-E 3)
```javascript
{
  "model": "openai/dall-e-3",
  "messages": [...],
  "modalities": ["image", "text"],
  "style": "vivid"  // или "natural"
}
```

## Примеры промптов

### Хорошие промпты
```
"A photorealistic portrait of a cyberpunk character with neon lights"
"An oil painting of a serene lake at sunset in impressionist style"
"A 3D render of a futuristic spaceship, highly detailed, 4k"
```

### Плохие промпты
```
"image"  // слишком короткий
"asdfghjkl"  // бессмысленный
"create"  // неспецифичный
```

## Обработка ошибок

```javascript
try {
  const images = await generateImage(apiKey, prompt, model);
  console.log('✅ Generated:', images);
} catch (error) {
  if (error.message.includes('401')) {
    console.error('❌ Invalid API key');
  } else if (error.message.includes('429')) {
    console.error('❌ Rate limit exceeded');
  } else if (error.message.includes('modalities')) {
    console.error('❌ Missing modalities parameter');
  } else {
    console.error('❌ Error:', error.message);
  }
}
```

## Полезные ссылки

- OpenRouter Image Models: https://openrouter.ai/models?order=newest&q=image
- OpenRouter API Docs: https://openrouter.ai/docs
- OpenRouter Discord: https://discord.gg/openrouter

---

**Важно**: Всегда используйте `modalities: ["image", "text"]` при генерации изображений через OpenRouter!

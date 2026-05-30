import { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Bot, Trash2 } from 'lucide-react';
import type { AppSettings, Message } from '../App';
import { MessageBubble } from './MessageBubble';

interface ChatInterfaceProps {
  settings: AppSettings;
  messages: Message[];
  onMessagesChange: (messages: Message[]) => void;
  onClearChat: () => void;
}

const SYSTEM_PROMPT = `You are a helpful AI assistant. When writing code, use standard markdown code blocks:

\`\`\`python
# code here
\`\`\`

You can use any language identifier (python, javascript, typescript, rust, go, java, bash, etc.).`;

// ── Utility ──────────────────────────────────────────────────────────────────

async function parseApiError(res: Response, label: string): Promise<Error> {
  const raw = await res.text();
  let msg = raw;
  try { msg = JSON.parse(raw)?.error?.message || raw; } catch {}
  return new Error(`${label}: ${msg.slice(0, 400)}`);
}

function isImageModel(model: string): boolean {
  const lower = model.toLowerCase();
  return (
    lower.includes('image') ||
    lower.includes('imagine') ||
    lower.includes('dall-e') ||
    lower.includes('flux') ||
    lower.includes('stable-diffusion') ||
    lower.includes('sdxl') ||
    lower.includes('playground') ||
    lower.includes('cogview') ||
    lower.includes('kandinsky') ||
    lower.includes('imagen') ||
    lower.includes('aurora') ||
    lower.includes('ideogram') ||
    lower.includes('recraft') ||
    lower === 'x-ai/grok-2-image'
  );
}

function isVideoModel(model: string): boolean {
  const lower = model.toLowerCase();
  return (
    lower.includes('video') ||
    lower.includes('runway') ||
    lower.includes('pika') ||
    lower.includes('stable-video') ||
    lower.includes('gen-3') ||
    lower.includes('veo') ||
    lower.includes('sora') ||
    lower.includes('kling')
  );
}

// ── Provider API calls ────────────────────────────────────────────────────────

async function callGemini(apiKey: string, messages: any[], model: string): Promise<{ content: string; images?: string[] }> {
  const systemMessages = messages.filter(m => m.role === 'system');
  const regularMessages = messages.filter(m => m.role !== 'system');

  const systemPrompt = systemMessages.length > 0
    ? `${SYSTEM_PROMPT}\n\n${systemMessages.map(m => m.content).join('\n\n')}`
    : SYSTEM_PROMPT;

  const contents = [
    { role: 'user', parts: [{ text: systemPrompt }] },
    ...regularMessages.map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    }))
  ];

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents, generationConfig: { temperature: 0.7, maxOutputTokens: 8192 } })
    }
  );
  if (!res.ok) throw await parseApiError(res, 'Gemini API error');
  const data = await res.json();
  return { content: data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response' };
}

async function callGeminiImage(apiKey: string, prompt: string, model: string): Promise<{ content: string; images: string[] }> {
  const imagenModel = model || 'imagen-3.0-generate-002';
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${imagenModel}:predict?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ instances: [{ prompt }], parameters: { sampleCount: 1 } })
    }
  );
  if (!res.ok) throw await parseApiError(res, 'Gemini Image API error');
  const data = await res.json();
  const images: string[] = (data.predictions || [])
    .map((p: any) => p.bytesBase64Encoded ? `data:${p.mimeType || 'image/png'};base64,${p.bytesBase64Encoded}` : null)
    .filter(Boolean);
  if (images.length === 0) throw new Error('Нет изображения в ответе Gemini');
  return { content: '', images };
}

async function validateOpenRouterDryRun(apiKey: string, model: string, messageCount: number): Promise<{ content: string }> {
  console.log('🧪 Dry run: validating without spending credits');
  try {
    const res = await fetch(`https://openrouter.ai/api/v1/models`, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': window.location.origin,
        'X-Title': 'ChozAI',
      }
    });
    if (!res.ok) {
      const errText = await res.text();
      let errMsg = 'Ошибка авторизации';
      try { errMsg = JSON.parse(errText)?.error?.message || errMsg; } catch {}
      return { content: `⚠️ **Dry Run: ошибка API ключа**\n\n${errMsg}` };
    }
    const data = await res.json();
    const models: any[] = data.data || [];
    const found = models.find((m: any) => m.id === model);
    if (!found) {
      const similar = models.filter((m: any) => m.id.includes(model.split('/').pop() || '')).slice(0, 3).map((m: any) => `\`${m.id}\``).join(', ');
      return { content: `⚠️ **Dry Run: модель не найдена**\n\nМодель \`${model}\` не найдена в OpenRouter.${similar ? `\n\nПохожие: ${similar}` : ''}` };
    }
    return { content: `✅ **Dry Run успешен** — запрос валиден, кредиты не потрачены.\n\nМодель: \`${model}\`\nСообщений: ${messageCount}\nКонтекст: ${found.context_length?.toLocaleString() || '?'} токенов` };
  } catch (e: any) {
    return { content: `⚠️ **Dry Run: ошибка сети**\n\n${e.message}` };
  }
}

async function callOpenRouter(apiKey: string, messages: any[], model: string, dryRun: boolean = false): Promise<{ content: string; images?: string[] }> {
  if (dryRun) {
    return validateOpenRouterDryRun(apiKey, model, messages.length);
  }

  const headers: Record<string, string> = {
    'Authorization': `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
    'HTTP-Referer': window.location.origin,
    'X-Title': 'ChozAI',
  };

  const requestBody: any = {
    model,
    messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages]
  };

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers,
    body: JSON.stringify(requestBody)
  });

  if (!res.ok) {
    const errText = await res.text();
    let errMsg = errText;
    try { errMsg = JSON.parse(errText)?.error?.message || errText; } catch {}
    throw new Error(errMsg.slice(0, 500));
  }
  const data = await res.json();
  const mc = data.choices?.[0]?.message?.content;

  if (Array.isArray(mc)) {
    const images: string[] = mc.filter((b: any) => b.type === 'image_url').map((b: any) => b.image_url?.url).filter(Boolean);
    const text = mc.filter((b: any) => b.type === 'text').map((b: any) => b.text).join('\n');
    if (images.length > 0) return { content: text, images };
    return { content: text || 'Нет ответа' };
  }
  return { content: typeof mc === 'string' ? mc : 'Нет ответа' };
}

async function callOpenRouterImage(apiKey: string, prompt: string, model: string, dryRun: boolean = false): Promise<{ content: string; images: string[] }> {
  if (dryRun) {
    return { ...await validateOpenRouterDryRun(apiKey, model, 1), images: [] };
  }

  console.log('🖼️ Image generation request:', { model, prompt: prompt.slice(0, 50) });

  const headers: Record<string, string> = {
    'Authorization': `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
    'HTTP-Referer': window.location.origin,
    'X-Title': 'ChozAI',
  };

  // Check if model explicitly supports multimodal output
  const supportsMultimodal = model.toLowerCase().includes('grok-2-vision') ||
                              model.toLowerCase().includes('pixtral') ||
                              model.toLowerCase().includes('claude-3') ||
                              model.toLowerCase().includes('gpt-4-vision') ||
                              model.toLowerCase().includes('gemini-1.5-pro-vision');

  const requestBody: any = {
    model,
    messages: [{ role: 'user', content: prompt }],
  };

  // Only add modalities if the model explicitly supports it
  if (supportsMultimodal) {
    requestBody.modalities = ['image', 'text'];
    console.log('✅ Model supports multimodal output, adding modalities parameter');
  } else {
    console.log('⚠️ Non-multimodal model - expecting direct image URL in response');
  }

  console.log('📤 Request body:', requestBody);

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers,
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('❌ API Error:', errorText);
    try {
      const errorData = JSON.parse(errorText);
      // If modalities error, try again without it
      if (errorData.error?.message?.includes('modalities') && supportsMultimodal) {
        console.log('⚠️ Retrying without modalities parameter...');
        delete requestBody.modalities;
        const retryResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers,
          body: JSON.stringify(requestBody)
        });
        if (!retryResponse.ok) {
          const retryErr = await retryResponse.text();
          let retryMsg = retryErr;
          try { retryMsg = JSON.parse(retryErr)?.error?.message || retryErr; } catch {}
          throw new Error(retryMsg.slice(0, 500));
        }
        const retryData = await retryResponse.json();
        return parseImageResponse(retryData);
      }
      throw new Error((errorData.error?.message || errorText).slice(0, 400));
    } catch (parseError) {
      throw new Error(`OpenRouter API error: ${errorText.slice(0, 400)}`);
    }
  }

  const data = await response.json();
  return parseImageResponse(data);
}

function parseImageResponse(data: any): { content: string; images: string[] } {
  console.log('📥 Full API response:', JSON.stringify(data, null, 2));

  // AGGRESSIVE IMAGE EXTRACTION - check EVERYWHERE
  const extractedImages: string[] = [];

  // Helper to check if something looks like an image URL
  const isImageUrl = (url: string) => {
    if (!url || typeof url !== 'string') return false;
    return /\.(png|jpg|jpeg|gif|webp|bmp)$/i.test(url) ||
           url.includes('oaidalleapiprodscus') ||
           url.includes('image') ||
           url.includes('cloudflare') ||
           url.includes('amazonaws') ||
           url.includes('openrouter') ||
           url.includes('storage.googleapis.com') ||
           url.includes('cdn');
  };

  // Deep scan entire response object for image URLs
  function deepScan(obj: any, path = 'root') {
    if (!obj || typeof obj !== 'object') return;

    for (const key in obj) {
      const value = obj[key];
      const currentPath = `${path}.${key}`;

      // If it's a string that looks like image URL
      if (typeof value === 'string' && (key.includes('url') || key.includes('image') || isImageUrl(value))) {
        if (value.startsWith('http') && !extractedImages.includes(value)) {
          console.log(`🔍 Found URL at ${currentPath}:`, value);
          extractedImages.push(value);
        }
      }
      // Recursively scan objects and arrays
      else if (typeof value === 'object') {
        deepScan(value, currentPath);
      }
    }
  }

  // Run deep scan
  deepScan(data);

  // Standard parsing
  const message = data.choices?.[0]?.message;

  if (message) {
    console.log('📋 Message content:', message.content);

    // Check message.images array (Grok format)
    if (message.images && Array.isArray(message.images)) {
      console.log('✅ Found message.images array (Grok format)');
      for (const img of message.images) {
        const url = img.image_url?.url || img.url;
        if (url && !extractedImages.includes(url)) {
          console.log('🖼️ Extracted from message.images:', url.slice(0, 100));
          extractedImages.push(url);
        }
      }
    }

    // Handle array content (multimodal)
    if (Array.isArray(message.content)) {
      console.log('✅ Content is array (multimodal)');
      const textParts: string[] = [];

      for (const part of message.content) {
        console.log('  📦 Part:', part);
        if (part.type === 'image_url') {
          const imageUrl = part.image_url?.url || part.url;
          if (imageUrl && !extractedImages.includes(imageUrl)) {
            extractedImages.push(imageUrl);
          }
        } else if (part.type === 'text') {
          textParts.push(part.text);
        } else if (part.url && !extractedImages.includes(part.url)) {
          extractedImages.push(part.url);
        }
      }

      if (extractedImages.length > 0) {
        console.log('✅ Extracted from array:', extractedImages);
        return { content: textParts.join('\n'), images: extractedImages };
      }
    }

    // Handle string content
    if (typeof message.content === 'string') {
      console.log('📝 Content is string');

      // Extract markdown images
      const markdownImages = Array.from(message.content.matchAll(/!\[.*?\]\((https?:\/\/[^\)]+)\)/g))
        .map(match => match[1]);

      markdownImages.forEach(url => {
        if (!extractedImages.includes(url)) extractedImages.push(url);
      });

      // Extract bare URLs
      const urlPattern = /https?:\/\/[^\s<>"{}|\\^`\[\]]+/g;
      const urls = message.content.match(urlPattern) || [];

      urls.forEach(url => {
        if (isImageUrl(url) && !extractedImages.includes(url)) {
          extractedImages.push(url);
        }
      });
    }
  }

  // Final check - if we found ANY images anywhere, return them
  if (extractedImages.length > 0) {
    console.log('✅ SUCCESS! Total images found:', extractedImages.length);
    console.log('📸 Image URLs:', extractedImages);
    return { content: '', images: extractedImages };
  }

  console.error('❌ NO IMAGES FOUND in entire response');
  throw new Error('Нейросеть не вернула изображение. Проверьте консоль браузера (F12) для деталей ответа.');
}

async function callClaude(apiKey: string, messages: any[], model: string): Promise<{ content: string }> {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ model, max_tokens: 4096, system: SYSTEM_PROMPT, messages })
  });
  if (!res.ok) throw await parseApiError(res, 'Claude API error');
  const data = await res.json();
  return { content: data.content?.[0]?.text || 'Нет ответа' };
}

async function callDeepSeek(apiKey: string, messages: any[], model: string): Promise<{ content: string }> {
  const res = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages] })
  });
  if (!res.ok) throw await parseApiError(res, 'DeepSeek API error');
  const data = await res.json();
  return { content: data.choices?.[0]?.message?.content || 'Нет ответа' };
}

async function callOpenAI(apiKey: string, messages: any[], model: string): Promise<{ content: string }> {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages] })
  });
  if (!res.ok) throw await parseApiError(res, 'OpenAI API error');
  const data = await res.json();
  return { content: data.choices?.[0]?.message?.content || 'Нет ответа' };
}

async function callOpenAIImage(apiKey: string, prompt: string, model: string): Promise<{ content: string; images: string[] }> {
  const dalleModel = model.toLowerCase().includes('dall-e-3') ? 'dall-e-3' : 'dall-e-2';
  const res = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: dalleModel, prompt, n: 1, size: '1024x1024', response_format: 'url' })
  });
  if (!res.ok) throw await parseApiError(res, 'OpenAI Image API error');
  const data = await res.json();
  const images: string[] = (data.data || [])
    .map((item: any) => item.url || (item.b64_json ? `data:image/png;base64,${item.b64_json}` : null))
    .filter(Boolean);
  if (images.length === 0) throw new Error('Нет изображения в ответе');
  return { content: '', images };
}

async function summarizeChat(settings: AppSettings, messages: Message[]): Promise<string> {
  if (messages.length === 0) return '';

  const summaryPrompt = `Summarize the following conversation in a concise way, capturing key points and context:\n\n${messages.map(m => `${m.role}: ${m.content}`).join('\n\n')}`;

  const summaryMessage: Message = {
    id: 'summary-temp',
    role: 'user',
    content: summaryPrompt,
    timestamp: new Date()
  };

  try {
    const response = await callAPI(settings, [summaryMessage]);
    return response.content || '';
  } catch (error) {
    console.error('Failed to summarize chat:', error);
    return '';
  }
}

// ── Main dispatcher ───────────────────────────────────────────────────────────

async function callAPI(
  settings: AppSettings,
  messages: Message[],
  memorySummary?: string
): Promise<{ content: string; images?: string[]; videos?: string[] }> {
  let conversationMessages = messages.map(m => ({ role: m.role, content: m.content }));

  // Inject memory summary if memory mode is enabled
  if (settings.memoryMode && memorySummary) {
    conversationMessages = [
      { role: 'system' as const, content: `Previous conversation summary: ${memorySummary}` },
      ...conversationMessages
    ];
  }

  const model = settings.model || 'gemini-2.0-flash-exp';
  const lastUserMessage = messages.filter(m => m.role === 'user').pop();
  const prompt = lastUserMessage?.content || '';

  const dryRun = settings.dryRunMode || false;

  switch (settings.provider) {
    case 'gemini':
      if (model.startsWith('imagen')) return callGeminiImage(settings.apiKey, prompt, model);
      return callGemini(settings.apiKey, conversationMessages, model);
    case 'openrouter':
      if (isImageModel(model)) return callOpenRouterImage(settings.apiKey, prompt, model, dryRun);
      return callOpenRouter(settings.apiKey, conversationMessages, model, dryRun);
    case 'claude':
      return callClaude(settings.apiKey, conversationMessages, model);
    case 'deepseek':
      return callDeepSeek(settings.apiKey, conversationMessages, model);
    case 'openai':
      if (isImageModel(model)) return callOpenAIImage(settings.apiKey, prompt, model);
      return callOpenAI(settings.apiKey, conversationMessages, model);
    default:
      throw new Error('Неподдерживаемый провайдер');
  }
}

// ── Component ─────────────────────────────────────────────────────────────────

export function ChatInterface({ settings, messages, onMessagesChange, onClearChat }: ChatInterfaceProps) {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [memorySummary, setMemorySummary] = useState('');
  const [loadingType, setLoadingType] = useState<'thinking' | 'drawing' | 'imagining'>('thinking');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingContent]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [input]);

  const sendMessage = async () => {
    if (!input.trim() || !settings.apiKey || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    const newMessages = [...messages, userMessage];
    onMessagesChange(newMessages);
    setInput('');
    setIsLoading(true);
    setStreamingContent('');

    // Determine loading type based on model
    const model = settings.model.toLowerCase();
    if (isVideoModel(model)) {
      setLoadingType('imagining');
    } else if (isImageModel(model)) {
      setLoadingType('drawing');
    } else {
      setLoadingType('thinking');
    }

    try {
      const response = await callAPI(settings, newMessages, memorySummary);

      const hasImages = response.images && response.images.length > 0;
      const hasVideos = response.videos && response.videos.length > 0;
      const hasText = response.content && response.content.trim().length > 0;

      // For media generation, no streaming
      if ((hasImages || hasVideos) && !hasText) {
        const assistantMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant' as const,
          content: response.content || '',
          images: response.images,
          videos: response.videos,
          timestamp: new Date(),
        };
        onMessagesChange([...newMessages, assistantMessage]);
        setIsLoading(false);

        // Update memory if memory mode is enabled
        if (settings.memoryMode) {
          const updatedMessages = [...newMessages, assistantMessage];
          const summary = await summarizeChat(settings, updatedMessages);
          setMemorySummary(summary);
        }
        return;
      }

      // Stream text response
      const fullContent = response.content;
      let currentIndex = 0;
      const streamInterval = setInterval(() => {
        if (currentIndex < fullContent.length) {
          currentIndex += Math.floor(Math.random() * 3) + 1;
          setStreamingContent(fullContent.slice(0, currentIndex));
        } else {
          clearInterval(streamInterval);
          const assistantMessage = {
            id: (Date.now() + 1).toString(),
            role: 'assistant' as const,
            content: response.content,
            images: response.images,
            videos: response.videos,
            timestamp: new Date(),
          };
          onMessagesChange([...newMessages, assistantMessage]);
          setStreamingContent('');
          setIsLoading(false);

          // Update memory if memory mode is enabled
          if (settings.memoryMode) {
            const updatedMessages = [...newMessages, assistantMessage];
            summarizeChat(settings, updatedMessages).then(summary => {
              setMemorySummary(summary);
            });
          }
        }
      }, 20);
    } catch (error) {
      onMessagesChange([...newMessages, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `Ошибка: ${error instanceof Error ? error.message : 'Неизвестная ошибка'}`,
        timestamp: new Date(),
      }]);
      setStreamingContent('');
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage();
  };

  if (!settings.apiKey) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-950">
        <div className="text-center">
          <Bot className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h2 className="text-xl text-gray-400">Настройте API ключ для начала</h2>
          <p className="text-sm text-gray-600 mt-2">Выберите провайдера и введите ключ в настройках</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-gray-950">
      {/* Clear Chat Button */}
      {messages.length > 0 && (
        <div className="px-4 py-2 border-b border-gray-800 flex justify-end">
          <button
            onClick={() => {
              if (confirm('Очистить все сообщения в этом чате?')) {
                onClearChat();
              }
            }}
            className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-400 hover:text-red-400 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Очистить чат
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-4 py-6">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center max-w-2xl">
              <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <Bot className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-2xl font-semibold text-white mb-3">Добро пожаловать в ChozAI</h2>
              <p className="text-gray-400 mb-6">
                Начните диалог с AI ассистентом. Задавайте вопросы, генерируйте код, создавайте изображения и многое другое.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-left">
                {[
                  'Напиши функцию на Python для сортировки массива',
                  'Создай красивый градиент для фона',
                  'Объясни как работает async/await',
                  'Помоги с алгоритмом поиска'
                ].map((example, i) => (
                  <button
                    key={i}
                    onClick={() => setInput(example)}
                    className="px-4 py-3 bg-gray-800 hover:bg-gray-750 text-gray-300 rounded-lg text-sm transition-colors text-left animate-fade-in"
                    style={{ animationDelay: `${i * 0.1}s` }}
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-4">
            {messages.map((message, index) => (
              <div key={message.id} className="animate-slide-up" style={{ animationDelay: `${index * 0.05}s` }}>
                <MessageBubble message={message} />
              </div>
            ))}
            {(isLoading || streamingContent) && (
              <div className="flex items-start gap-3 animate-slide-up">
                <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 max-w-3xl">
                  {streamingContent ? (
                    <div className="bg-gray-800 text-gray-100 rounded-2xl rounded-tl-sm px-4 py-3">
                      <div className="whitespace-pre-wrap break-words">
                        {streamingContent}
                        <span className="inline-block w-1 h-4 bg-purple-400 ml-1 animate-pulse" />
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 bg-gray-800 rounded-2xl px-4 py-3">
                      <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 font-medium animate-shimmer bg-[length:200%_100%]">
                        {loadingType === 'drawing' ? 'Drawing' : loadingType === 'imagining' ? 'Imagining' : 'Thinking'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <div className="border-t border-gray-800 p-4 bg-gray-900">
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto flex gap-3">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Напишите сообщение..."
            rows={1}
            disabled={isLoading}
            className="flex-1 px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            style={{ maxHeight: '200px', minHeight: '44px' }}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="px-6 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed text-white rounded-xl transition-all flex items-center gap-2 hover:scale-105 active:scale-95"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </button>
        </form>
      </div>
    </div>
  );
}
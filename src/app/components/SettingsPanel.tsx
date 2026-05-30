import { Key, Info, ExternalLink, Sparkles, Brain, AlertTriangle, Save, List, Trash2, Check, TestTube } from 'lucide-react';
import { useState } from 'react';
import type { AppSettings, Provider, ApiPreset } from '../App';

interface SettingsPanelProps {
  settings: AppSettings;
  onSettingsChange: (settings: AppSettings) => void;
  onClose: () => void;
  presets: ApiPreset[];
  onSavePreset: (preset: ApiPreset) => void;
  onLoadPreset: (preset: ApiPreset) => void;
  onDeletePreset: (id: string) => void;
}

interface ProviderConfig {
  value: Provider;
  label: string;
  placeholder: string;
  info?: string;
  link?: string;
  defaultModel: string;
  modelPlaceholder: string;
  modelExamples: string[];
}

const providers: ProviderConfig[] = [
  {
    value: 'gemini',
    label: 'Google Gemini',
    placeholder: 'Введите API ключ Gemini',
    info: 'Бесплатный ключ можно получить здесь',
    link: 'https://aistudio.google.com/app/apikey',
    defaultModel: 'gemini-2.0-flash-exp',
    modelPlaceholder: 'gemini-2.0-flash-exp',
    modelExamples: ['gemini-2.0-flash-exp', 'gemini-1.5-pro', 'gemini-1.5-flash', 'gemini-1.5-flash-8b']
  },
  {
    value: 'openrouter',
    label: 'OpenRouter',
    placeholder: 'Введите API ключ OpenRouter',
    info: 'Бесплатные модели: поиск "free" в списке моделей',
    link: 'https://openrouter.ai/models?order=newest&supported_parameters=tools&q=free',
    defaultModel: 'deepseek/deepseek-chat-v3-free',
    modelPlaceholder: 'deepseek/deepseek-chat-v3-free',
    modelExamples: ['deepseek/deepseek-chat-v3-free', 'google/gemini-2.0-flash-exp:free', 'meta-llama/llama-3.3-70b-instruct:free']
  },
  {
    value: 'claude',
    label: 'Anthropic Claude',
    placeholder: 'Введите API ключ Anthropic',
    link: 'https://console.anthropic.com/settings/keys',
    defaultModel: 'claude-3-5-sonnet-20241022',
    modelPlaceholder: 'claude-3-5-sonnet-20241022',
    modelExamples: ['claude-3-5-sonnet-20241022', 'claude-3-5-haiku-20241022', 'claude-3-opus-20240229']
  },
  {
    value: 'deepseek',
    label: 'DeepSeek',
    placeholder: 'Введите API ключ DeepSeek',
    link: 'https://platform.deepseek.com/api_keys',
    defaultModel: 'deepseek-chat',
    modelPlaceholder: 'deepseek-chat',
    modelExamples: ['deepseek-chat', 'deepseek-reasoner']
  },
  {
    value: 'openai',
    label: 'OpenAI',
    placeholder: 'Введите API ключ OpenAI',
    link: 'https://platform.openai.com/api-keys',
    defaultModel: 'gpt-4o',
    modelPlaceholder: 'gpt-4o',
    modelExamples: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'gpt-3.5-turbo']
  },
];

export function SettingsPanel({ settings, onSettingsChange, onClose, presets, onSavePreset, onLoadPreset, onDeletePreset }: SettingsPanelProps) {
  const selectedProvider = providers.find(p => p.value === settings.provider);
  const [showPresets, setShowPresets] = useState(false);
  const [presetName, setPresetName] = useState('');
  const [showSavePreset, setShowSavePreset] = useState(false);

  const handleProviderChange = (provider: Provider) => {
    const providerConfig = providers.find(p => p.value === provider);
    const defaultModel = providerConfig?.defaultModel || '';
    onSettingsChange({ ...settings, provider, model: defaultModel });
  };

  const handleSaveNewPreset = () => {
    if (!presetName.trim() || !settings.apiKey) return;
    const preset: ApiPreset = {
      id: Date.now().toString(),
      name: presetName.trim(),
      provider: settings.provider,
      apiKey: settings.apiKey,
      model: settings.model
    };
    onSavePreset(preset);
    setPresetName('');
    setShowSavePreset(false);
  };

  return (
    <div className="w-full md:w-96 border-r border-gray-800 bg-gray-900 flex flex-col absolute md:relative z-30 h-full md:h-auto">
      <div className="p-6 flex-1 overflow-y-auto">
        <h2 className="text-xl font-semibold text-white mb-6">Настройки</h2>

        {/* Provider Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-300 mb-3">
            AI Провайдер
          </label>
          <div className="space-y-2">
            {providers.map((provider) => (
              <button
                key={provider.value}
                onClick={() => handleProviderChange(provider.value)}
                className={`w-full text-left px-4 py-3 rounded-lg transition-all ${
                  settings.provider === provider.value
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-750'
                }`}
              >
                <div className="font-medium">{provider.label}</div>
                {provider.info && settings.provider === provider.value && (
                  <div className="text-xs mt-1 opacity-90">{provider.info}</div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Model Input */}
        {selectedProvider && (
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Модель
            </label>
            <div className="relative">
              <Sparkles className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="text"
                value={settings.model}
                onChange={(e) => onSettingsChange({ ...settings, model: e.target.value })}
                placeholder={selectedProvider.modelPlaceholder}
                className="w-full pl-11 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            {selectedProvider.modelExamples.length > 0 && (
              <div className="mt-2 text-xs text-gray-500">
                Примеры: {selectedProvider.modelExamples.join(', ')}
              </div>
            )}
          </div>
        )}

        {/* API Key Input */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-300">
              API Ключ
            </label>
            <button
              onClick={() => setShowPresets(!showPresets)}
              className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1"
            >
              <List className="w-3 h-3" />
              Пресеты
            </button>
          </div>
          <div className="relative">
            <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              type="password"
              value={settings.apiKey}
              onChange={(e) => onSettingsChange({ ...settings, apiKey: e.target.value })}
              placeholder={selectedProvider?.placeholder}
              className="w-full pl-11 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          {settings.apiKey && (
            <button
              onClick={() => setShowSavePreset(!showSavePreset)}
              className="mt-2 w-full flex items-center justify-center gap-2 px-3 py-2 bg-gray-800 hover:bg-gray-750 text-gray-300 rounded-lg transition-colors text-sm"
            >
              <Save className="w-4 h-4" />
              Сохранить как пресет
            </button>
          )}
          {showSavePreset && (
            <div className="mt-2 flex gap-2">
              <input
                type="text"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                placeholder="Название пресета"
                onKeyDown={(e) => e.key === 'Enter' && handleSaveNewPreset()}
                className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <button
                onClick={handleSaveNewPreset}
                disabled={!presetName.trim()}
                className="px-3 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
              >
                <Check className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Presets List */}
        {showPresets && presets.length > 0 && (
          <div className="mb-6 bg-gray-800 border border-gray-700 rounded-lg p-3">
            <h4 className="text-sm font-medium text-white mb-2">Сохраненные пресеты</h4>
            <div className="space-y-2">
              {presets.map((preset) => (
                <div key={preset.id} className="flex items-center justify-between p-2 bg-gray-750 rounded-lg group">
                  <button
                    onClick={() => onLoadPreset(preset)}
                    className="flex-1 text-left"
                  >
                    <div className="text-sm font-medium text-white">{preset.name}</div>
                    <div className="text-xs text-gray-400">
                      {providers.find(p => p.value === preset.provider)?.label} • {preset.model}
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Удалить пресет "${preset.name}"?`)) {
                        onDeletePreset(preset.id);
                      }
                    }}
                    className="p-1 opacity-0 group-hover:opacity-100 hover:bg-red-600 rounded transition-all"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Memory Mode Toggle */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
              <Brain className="w-4 h-4 text-purple-400" />
              Режим памяти
            </label>
            <button
              onClick={() => onSettingsChange({ ...settings, memoryMode: !settings.memoryMode })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                settings.memoryMode ? 'bg-purple-600' : 'bg-gray-700'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  settings.memoryMode ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
          {settings.memoryMode && (
            <div className="bg-yellow-900/20 border border-yellow-700/30 rounded-lg p-3 flex gap-2">
              <AlertTriangle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-yellow-200">
                Режим памяти суммаризирует весь чат после каждого ответа, что позволяет AI помнить контекст,
                но расходует больше API кредитов/запросов.
              </p>
            </div>
          )}
        </div>

        {/* Dry Run Mode Toggle (OpenRouter only) */}
        {settings.provider === 'openrouter' && (
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
                <TestTube className="w-4 h-4 text-blue-400" />
                Режим тестирования (Dry Run)
              </label>
              <button
                onClick={() => onSettingsChange({ ...settings, dryRunMode: !settings.dryRunMode })}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings.dryRunMode ? 'bg-blue-600' : 'bg-gray-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.dryRunMode ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            {settings.dryRunMode && (
              <div className="bg-blue-900/20 border border-blue-700/30 rounded-lg p-3 flex gap-2">
                <Info className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-blue-200">
                  В режиме тестирования запросы проверяются на валидность, но не выполняются.
                  Кредиты не расходуются. Используйте для проверки настроек API.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Info Box */}
        {selectedProvider && (
          <div className="bg-blue-900/20 border border-blue-700/30 rounded-lg p-4">
            <div className="flex gap-3">
              <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-blue-200 mb-2">
                  {selectedProvider.info || 'Получите API ключ на сайте провайдера'}
                </p>
                {selectedProvider.link && (
                  <a
                    href={selectedProvider.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    Получить ключ
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </div>
        )}

        {/* System Prompt Info */}
        <div className="mt-6 bg-gray-800 border border-gray-700 rounded-lg p-4">
          <h3 className="text-sm font-medium text-white mb-2">Возможности</h3>
          <ul className="text-sm text-gray-400 space-y-1.5">
            <li>• Генерация кода с подсветкой синтаксиса</li>
            <li>• Создание изображений (если поддерживается)</li>
            <li>• Генерация видео (если поддерживается)</li>
            <li>• Скачивание сгенерированных медиа</li>
          </ul>
        </div>
      </div>

      <div className="p-4 border-t border-gray-800">
        <button
          onClick={onClose}
          disabled={!settings.apiKey}
          className="w-full py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
        >
          {settings.apiKey ? 'Начать общение' : 'Введите API ключ'}
        </button>
      </div>
    </div>
  );
}
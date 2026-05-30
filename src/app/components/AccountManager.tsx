import { Download, Upload, Cloud, CloudOff, User, Settings as SettingsIcon } from 'lucide-react';
import { useState, useRef } from 'react';
import type { Chat, AppSettings, ApiPreset } from '../App';

interface AccountData {
  version: string;
  exportDate: string;
  settings: AppSettings;
  chats: Chat[];
  presets: ApiPreset[];
  serverConfig?: {
    enabled: boolean;
    serverUrl: string;
    email: string;
  };
}

interface AccountManagerProps {
  settings: AppSettings;
  chats: Chat[];
  presets: ApiPreset[];
  onImportAccount: (data: AccountData) => void;
}

export function AccountManager({ settings, chats, presets, onImportAccount }: AccountManagerProps) {
  const [showServerConfig, setShowServerConfig] = useState(false);
  const [serverConfig, setServerConfig] = useState({
    enabled: false,
    serverUrl: '',
    email: '',
    token: ''
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportAccount = () => {
    const accountData: AccountData = {
      version: '1.0.0',
      exportDate: new Date().toISOString(),
      settings: {
        ...settings,
        apiKey: '' // Don't export API key for security
      },
      chats,
      presets: presets.map(p => ({ ...p, apiKey: '' })), // Don't export API keys
      serverConfig: serverConfig.enabled ? {
        enabled: serverConfig.enabled,
        serverUrl: serverConfig.serverUrl,
        email: serverConfig.email
      } : undefined
    };

    const dataStr = JSON.stringify(accountData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `chozai-account-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportAccount = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const accountData: AccountData = JSON.parse(event.target?.result as string);

        // Validate data structure
        if (!accountData.version || !accountData.chats) {
          throw new Error('Неверный формат файла аккаунта');
        }

        if (confirm('Импортировать аккаунт? Это заменит все текущие данные.')) {
          onImportAccount(accountData);
        }
      } catch (error) {
        alert('Ошибка при импорте: ' + (error instanceof Error ? error.message : 'Неизвестная ошибка'));
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSyncToServer = async () => {
    if (!serverConfig.serverUrl || !serverConfig.email || !serverConfig.token) {
      alert('Заполните все поля для синхронизации');
      return;
    }

    try {
      const accountData: AccountData = {
        version: '1.0.0',
        exportDate: new Date().toISOString(),
        settings,
        chats,
        presets
      };

      const response = await fetch(`${serverConfig.serverUrl}/api/chozai/sync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${serverConfig.token}`
        },
        body: JSON.stringify({
          email: serverConfig.email,
          data: accountData
        })
      });

      if (!response.ok) {
        throw new Error('Ошибка синхронизации с сервером');
      }

      alert('✅ Данные успешно синхронизированы с сервером');
    } catch (error) {
      alert('❌ Ошибка синхронизации: ' + (error instanceof Error ? error.message : 'Неизвестная ошибка'));
    }
  };

  const handleLoadFromServer = async () => {
    if (!serverConfig.serverUrl || !serverConfig.email || !serverConfig.token) {
      alert('Заполните все поля для загрузки');
      return;
    }

    try {
      const response = await fetch(`${serverConfig.serverUrl}/api/chozai/load?email=${serverConfig.email}`, {
        headers: {
          'Authorization': `Bearer ${serverConfig.token}`
        }
      });

      if (!response.ok) {
        throw new Error('Ошибка загрузки с сервера');
      }

      const accountData: AccountData = await response.json();

      if (confirm('Загрузить данные с сервера? Это заменит все текущие данные.')) {
        onImportAccount(accountData);
        alert('✅ Данные успешно загружены с сервера');
      }
    } catch (error) {
      alert('❌ Ошибка загрузки: ' + (error instanceof Error ? error.message : 'Неизвестная ошибка'));
    }
  };

  return (
    <div className="p-4 bg-gray-900 rounded-lg border border-gray-800">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <User className="w-5 h-5" />
        Управление аккаунтом
      </h3>

      <div className="space-y-3">
        {/* Export/Import */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleExportAccount}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors text-sm"
          >
            <Download className="w-4 h-4" />
            Экспорт аккаунта
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm"
          >
            <Upload className="w-4 h-4" />
            Импорт аккаунта
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleImportAccount}
          className="hidden"
        />

        {/* Server Sync Toggle */}
        <button
          onClick={() => setShowServerConfig(!showServerConfig)}
          className="w-full flex items-center justify-between px-4 py-2 bg-gray-800 hover:bg-gray-750 text-gray-300 rounded-lg transition-colors text-sm"
        >
          <span className="flex items-center gap-2">
            {serverConfig.enabled ? <Cloud className="w-4 h-4 text-green-400" /> : <CloudOff className="w-4 h-4" />}
            Синхронизация с сервером
          </span>
          <SettingsIcon className="w-4 h-4" />
        </button>

        {/* Server Config */}
        {showServerConfig && (
          <div className="p-4 bg-gray-800 rounded-lg space-y-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1">URL сервера</label>
              <input
                type="text"
                value={serverConfig.serverUrl}
                onChange={(e) => setServerConfig({ ...serverConfig, serverUrl: e.target.value })}
                placeholder="https://your-server.com"
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Email</label>
              <input
                type="email"
                value={serverConfig.email}
                onChange={(e) => setServerConfig({ ...serverConfig, email: e.target.value })}
                placeholder="your@email.com"
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Токен доступа</label>
              <input
                type="password"
                value={serverConfig.token}
                onChange={(e) => setServerConfig({ ...serverConfig, token: e.target.value })}
                placeholder="Токен от сервера"
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="serverEnabled"
                checked={serverConfig.enabled}
                onChange={(e) => setServerConfig({ ...serverConfig, enabled: e.target.checked })}
                className="w-4 h-4 rounded bg-gray-700 border-gray-600"
              />
              <label htmlFor="serverEnabled" className="text-sm text-gray-300">
                Включить синхронизацию
              </label>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={handleSyncToServer}
                disabled={!serverConfig.enabled}
                className="flex items-center justify-center gap-2 px-3 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded text-sm transition-colors"
              >
                <Cloud className="w-4 h-4" />
                На сервер
              </button>
              <button
                onClick={handleLoadFromServer}
                disabled={!serverConfig.enabled}
                className="flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded text-sm transition-colors"
              >
                <Download className="w-4 h-4" />
                С сервера
              </button>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="p-3 bg-gray-800 rounded-lg">
          <div className="text-xs text-gray-400 space-y-1">
            <div className="flex justify-between">
              <span>Чатов:</span>
              <span className="text-white font-medium">{chats.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Сообщений:</span>
              <span className="text-white font-medium">
                {chats.reduce((sum, chat) => sum + chat.messages.length, 0)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Пресетов:</span>
              <span className="text-white font-medium">{presets.length}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

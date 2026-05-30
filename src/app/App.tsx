import { useState, useEffect } from 'react';
import { ChatInterface } from './components/ChatInterface';
import { SettingsPanel } from './components/SettingsPanel';
import { ChatSidebar } from './components/ChatSidebar';
import { AccountManager } from './components/AccountManager';
import { ChozAIPlus } from './components/ChozAIPlus';
import { Settings, MessageSquare, User, Sparkles, Menu, X } from 'lucide-react';

export type Provider = 'openrouter' | 'claude' | 'deepseek' | 'gemini' | 'openai';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  images?: string[];
  videos?: string[];
  timestamp: Date;
}

export interface Chat {
  id: string;
  name: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
}

export interface AppSettings {
  provider: Provider;
  apiKey: string;
  model: string;
  memoryMode: boolean;
  dryRunMode: boolean;
}

export interface ApiPreset {
  id: string;
  name: string;
  provider: Provider;
  apiKey: string;
  model: string;
}

const STORAGE_KEY = 'chozai_settings';
const CHATS_STORAGE_KEY = 'chozai_chats';
const PRESETS_STORAGE_KEY = 'chozai_presets';

export default function App() {
  const [showSettings, setShowSettings] = useState(false);
  const [showAccount, setShowAccount] = useState(false);
  const [showPlus, setShowPlus] = useState(false);
  const [showChatSidebar, setShowChatSidebar] = useState(window.innerWidth >= 768);
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          provider: parsed.provider || 'gemini',
          apiKey: parsed.apiKey || '',
          model: parsed.model || 'gemini-2.0-flash-exp',
          memoryMode: parsed.memoryMode || false,
          dryRunMode: parsed.dryRunMode || false,
        };
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
    return {
      provider: 'gemini',
      apiKey: '',
      model: 'gemini-2.0-flash-exp',
      memoryMode: false,
      dryRunMode: false,
    };
  });

  const [chats, setChats] = useState<Chat[]>(() => {
    try {
      const saved = localStorage.getItem(CHATS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.map((chat: any) => ({
          ...chat,
          createdAt: new Date(chat.createdAt),
          updatedAt: new Date(chat.updatedAt),
          messages: chat.messages.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) }))
        }));
      }
    } catch (error) {
      console.error('Failed to load chats:', error);
    }
    return [{
      id: Date.now().toString(),
      name: 'Новый чат',
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date()
    }];
  });

  const [currentChatId, setCurrentChatId] = useState<string>(() => chats[0]?.id);

  const [presets, setPresets] = useState<ApiPreset[]>(() => {
    try {
      const saved = localStorage.getItem(PRESETS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (error) {
      console.error('Failed to load presets:', error);
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(CHATS_STORAGE_KEY, JSON.stringify(chats));
    } catch (error) {
      console.error('Failed to save chats:', error);
    }
  }, [chats]);

  useEffect(() => {
    try {
      localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(presets));
    } catch (error) {
      console.error('Failed to save presets:', error);
    }
  }, [presets]);

  const currentChat = chats.find(c => c.id === currentChatId) || chats[0];

  const handleImportAccount = (accountData: any) => {
    // Import settings (but keep current API key if not provided)
    if (accountData.settings) {
      setSettings({
        ...accountData.settings,
        apiKey: accountData.settings.apiKey || settings.apiKey
      });
    }

    // Import chats
    if (accountData.chats) {
      const importedChats = accountData.chats.map((chat: any) => ({
        ...chat,
        createdAt: new Date(chat.createdAt),
        updatedAt: new Date(chat.updatedAt),
        messages: chat.messages.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) }))
      }));
      setChats(importedChats);
      setCurrentChatId(importedChats[0]?.id);
    }

    // Import presets
    if (accountData.presets) {
      setPresets(accountData.presets);
    }
  };

  return (
    <div className="size-full flex flex-col bg-gray-950">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowChatSidebar(!showChatSidebar)}
            className="md:hidden p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            {showChatSidebar ? <X className="w-5 h-5 text-gray-400" /> : <Menu className="w-5 h-5 text-gray-400" />}
          </button>
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
            <MessageSquare className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">ChozAI</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setShowAccount(!showAccount);
              if (!showAccount) setShowSettings(false);
            }}
            className={`p-2 hover:bg-gray-800 rounded-lg transition-colors ${showAccount ? 'bg-gray-800' : ''}`}
          >
            <User className="w-5 h-5 text-gray-400" />
          </button>
          <button
            onClick={() => {
              setShowSettings(!showSettings);
              if (!showSettings) setShowAccount(false);
            }}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <Settings className={`w-5 h-5 text-gray-400 ${showSettings ? 'rotate-90' : ''} transition-transform`} />
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden relative">
        {/* Mobile backdrop */}
        {(showChatSidebar || showSettings || showAccount) && (
          <div 
            className="fixed inset-0 bg-black/50 z-20 md:hidden"
            onClick={() => {
              setShowChatSidebar(false);
              setShowSettings(false);
              setShowAccount(false);
            }}
          />
        )}

        {/* Chat Sidebar */}
        {showChatSidebar && (
          <ChatSidebar
            chats={chats}
            currentChatId={currentChatId}
            onChatSelect={(id) => {
              setCurrentChatId(id);
              if (window.innerWidth < 768) setShowChatSidebar(false);
            }}
            onNewChat={() => {
              const newChat: Chat = {
                id: Date.now().toString(),
                name: 'Новый чат',
                messages: [],
                createdAt: new Date(),
                updatedAt: new Date()
              };
              setChats([...chats, newChat]);
              setCurrentChatId(newChat.id);
            }}
            onDeleteChat={(chatId) => {
              const filtered = chats.filter(c => c.id !== chatId);
              setChats(filtered.length > 0 ? filtered : [{
                id: Date.now().toString(),
                name: 'Новый чат',
                messages: [],
                createdAt: new Date(),
                updatedAt: new Date()
              }]);
              if (currentChatId === chatId) {
                setCurrentChatId(filtered[0]?.id || Date.now().toString());
              }
            }}
            onRenameChat={(chatId, newName) => {
              setChats(chats.map(c => c.id === chatId ? { ...c, name: newName } : c));
            }}
            onExportChats={() => {
              const dataStr = JSON.stringify(chats, null, 2);
              const dataBlob = new Blob([dataStr], { type: 'application/json' });
              const url = URL.createObjectURL(dataBlob);
              const link = document.createElement('a');
              link.href = url;
              link.download = `chozai-chats-${new Date().toISOString().split('T')[0]}.json`;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              URL.revokeObjectURL(url);
            }}
            onImportChats={(file) => {
              const reader = new FileReader();
              reader.onload = (e) => {
                try {
                  const imported = JSON.parse(e.target?.result as string);
                  const validChats = imported.map((chat: any) => ({
                    ...chat,
                    createdAt: new Date(chat.createdAt),
                    updatedAt: new Date(chat.updatedAt),
                    messages: chat.messages.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) }))
                  }));
                  setChats([...chats, ...validChats]);
                } catch (error) {
                  alert('Ошибка при импорте чатов: ' + (error instanceof Error ? error.message : 'Неизвестная ошибка'));
                }
              };
              reader.readAsText(file);
            }}
          />
        )}

        {/* Account Panel */}
        {showAccount && (
          <div className="w-full md:w-96 border-r border-gray-800 bg-gray-900 flex flex-col overflow-y-auto absolute md:relative z-30 h-full md:h-auto">
            <div className="p-6">
              <AccountManager
                settings={settings}
                chats={chats}
                presets={presets}
                onImportAccount={handleImportAccount}
              />
            </div>
          </div>
        )}

        {/* Settings Panel */}
        {showSettings && (
          <SettingsPanel
            settings={settings}
            onSettingsChange={setSettings}
            onClose={() => setShowSettings(false)}
            presets={presets}
            onSavePreset={(preset) => setPresets([...presets, preset])}
            onLoadPreset={(preset) => {
              setSettings({
                provider: preset.provider,
                apiKey: preset.apiKey,
                model: preset.model,
                memoryMode: settings.memoryMode
              });
            }}
            onDeletePreset={(id) => setPresets(presets.filter(p => p.id !== id))}
          />
        )}

        {/* Chat Interface */}
        <ChatInterface
          settings={settings}
          messages={currentChat.messages}
          onMessagesChange={(messages) => {
            setChats(chats.map(c => c.id === currentChatId ? {
              ...c,
              messages,
              updatedAt: new Date(),
              name: c.messages.length === 0 && messages.length > 0
                ? messages[0].content.slice(0, 30) + (messages[0].content.length > 30 ? '...' : '')
                : c.name
            } : c));
          }}
          onClearChat={() => {
            setChats(chats.map(c => c.id === currentChatId ? { ...c, messages: [], updatedAt: new Date() } : c));
          }}
        />

        {/* ChozAI+ Floating Button */}
        <button
          onClick={() => setShowPlus(true)}
          className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-br from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 rounded-full flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all z-40"
          title="ChozAI+ - Подписка и кредиты"
        >
          <Sparkles className="w-7 h-7 text-white" />
        </button>
      </div>

      {/* ChozAI+ Modal */}
      {showPlus && <ChozAIPlus onClose={() => setShowPlus(false)} />}
    </div>
  );
}
import { MessageSquare, Plus, Trash2, Download, Upload, Edit2, Check, X } from 'lucide-react';
import { useState, useRef } from 'react';
import type { Chat } from '../App';

interface ChatSidebarProps {
  chats: Chat[];
  currentChatId: string;
  onChatSelect: (chatId: string) => void;
  onNewChat: () => void;
  onDeleteChat: (chatId: string) => void;
  onRenameChat: (chatId: string, newName: string) => void;
  onExportChats: () => void;
  onImportChats: (file: File) => void;
}

export function ChatSidebar({
  chats,
  currentChatId,
  onChatSelect,
  onNewChat,
  onDeleteChat,
  onRenameChat,
  onExportChats,
  onImportChats,
}: ChatSidebarProps) {
  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleStartEdit = (chat: Chat) => {
    setEditingChatId(chat.id);
    setEditingName(chat.name);
  };

  const handleSaveEdit = () => {
    if (editingChatId && editingName.trim()) {
      onRenameChat(editingChatId, editingName.trim());
    }
    setEditingChatId(null);
    setEditingName('');
  };

  const handleCancelEdit = () => {
    setEditingChatId(null);
    setEditingName('');
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportChats(file);
      e.target.value = '';
    }
  };

  return (
    <div className="w-64 md:w-72 lg:w-80 border-r border-gray-800 bg-gray-900 flex flex-col absolute md:relative z-30 h-full md:h-auto">
      {/* Header */}
      <div className="p-4 border-b border-gray-800">
        <button
          onClick={onNewChat}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          Новый чат
        </button>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto p-2">
        {chats.map((chat) => (
          <div
            key={chat.id}
            className={`group relative mb-1 rounded-lg transition-all ${
              currentChatId === chat.id
                ? 'bg-purple-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-750'
            }`}
          >
            {editingChatId === chat.id ? (
              <div className="flex items-center gap-1 p-2">
                <input
                  type="text"
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveEdit();
                    if (e.key === 'Escape') handleCancelEdit();
                  }}
                  className="flex-1 px-2 py-1 bg-gray-700 border border-gray-600 rounded text-sm text-white focus:outline-none focus:ring-1 focus:ring-purple-500"
                  autoFocus
                />
                <button
                  onClick={handleSaveEdit}
                  className="p-1 hover:bg-gray-600 rounded transition-colors"
                >
                  <Check className="w-4 h-4 text-green-400" />
                </button>
                <button
                  onClick={handleCancelEdit}
                  className="p-1 hover:bg-gray-600 rounded transition-colors"
                >
                  <X className="w-4 h-4 text-red-400" />
                </button>
              </div>
            ) : (
              <>
                <button
                  onClick={() => onChatSelect(chat.id)}
                  className="w-full flex items-start gap-2 p-3 text-left"
                >
                  <MessageSquare className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{chat.name}</div>
                    {chat.messages.length > 0 ? (
                      <div className="text-xs opacity-70 mt-0.5 truncate">
                        {chat.messages[chat.messages.length - 1].content.slice(0, 40)}
                        {chat.messages[chat.messages.length - 1].content.length > 40 ? '...' : ''}
                      </div>
                    ) : (
                      <div className="text-xs opacity-50 mt-0.5 italic">Нет сообщений</div>
                    )}
                  </div>
                </button>
                <div className="absolute right-2 top-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleStartEdit(chat)}
                    className="p-1 hover:bg-gray-700 rounded transition-colors"
                    title="Переименовать"
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('Удалить этот чат?')) {
                        onDeleteChat(chat.id);
                      }
                    }}
                    className="p-1 hover:bg-red-600 rounded transition-colors"
                    title="Удалить"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      {/* Footer Actions */}
      <div className="p-3 border-t border-gray-800 space-y-2">
        <button
          onClick={onExportChats}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-gray-800 hover:bg-gray-750 text-gray-300 rounded-lg transition-colors text-sm"
        >
          <Download className="w-4 h-4" />
          Экспорт чатов
        </button>
        <button
          onClick={handleImportClick}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-gray-800 hover:bg-gray-750 text-gray-300 rounded-lg transition-colors text-sm"
        >
          <Upload className="w-4 h-4" />
          Импорт чатов
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
    </div>
  );
}
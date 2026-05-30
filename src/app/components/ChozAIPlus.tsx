import { useState } from 'react';
import { X, Sparkles, CreditCard, Copy, Check, Zap, AlertCircle, ArrowRight } from 'lucide-react';

interface ChozAIPlusProps {
  onClose: () => void;
}

export function ChozAIPlus({ onClose }: ChozAIPlusProps) {
  const [copied, setCopied] = useState(false);
  const [showPaymentInstructions, setShowPaymentInstructions] = useState(false);
  const cardNumber = '2200 7012 0696 2265';

  const copyCardNumber = () => {
    navigator.clipboard.writeText(cardNumber.replace(/\s/g, ''));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (showPaymentInstructions) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <div className="w-full max-w-lg bg-gradient-to-br from-gray-900 to-gray-950 rounded-2xl shadow-2xl border border-purple-500/20 overflow-hidden">
          {/* Header */}
          <div className="relative bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-6">
            <button
              onClick={() => setShowPaymentInstructions(false)}
              className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-white" />
            </button>
            <div className="flex items-center gap-3">
              <CreditCard className="w-8 h-8 text-white" />
              <h2 className="text-2xl font-bold text-white">Инструкция по оплате</h2>
            </div>
          </div>

          {/* Instructions */}
          <div className="p-6 space-y-4">
            <div className="bg-yellow-900/30 border border-yellow-600/50 rounded-lg p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-yellow-100">
                Следуйте инструкции внимательно, чтобы платеж был обработан в течение 24 часов
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-white text-lg mb-3">Шаги для оплаты:</h3>
              
              {[
                'Перейдите на сайт OpenRouter и войдите в свой аккаунт',
                'Нажмите на кнопку "Add Credits" или "Пополнить баланс"',
                'В форме оплаты выберите опцию "Use Crypto"',
                'Нажмите кнопку "Оплатить" или "Pay"',
                'Скопируйте ссылку на страницу оплаты',
                'Выполните перевод на карту ниже',
                'Отправьте скриншот перевода + скопированную ссылку в Telegram @Gleeshk или Chozachat @glshk_dev',
                'Ожидайте зачисление средств в течение 24 часов'
              ].map((step, i) => (
                <div key={i} className="flex gap-3">
                  <div className="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold text-white">
                    {i + 1}
                  </div>
                  <p className="text-gray-300 text-sm pt-0.5">{step}</p>
                </div>
              ))}
            </div>

            {/* Card Number */}
            <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-4 mt-6">
              <label className="text-sm text-gray-400 mb-2 block">Номер карты для перевода</label>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 font-mono text-white text-lg">
                  {cardNumber}
                </div>
                <button
                  onClick={copyCardNumber}
                  className="p-3 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
                >
                  {copied ? (
                    <Check className="w-5 h-5 text-white" />
                  ) : (
                    <Copy className="w-5 h-5 text-white" />
                  )}
                </button>
              </div>
            </div>

            <button
              onClick={() => setShowPaymentInstructions(false)}
              className="w-full bg-gray-700 hover:bg-gray-600 text-white font-semibold py-3 rounded-xl transition-colors mt-6"
            >
              Назад
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-gradient-to-br from-gray-900 to-gray-950 rounded-2xl shadow-2xl border border-purple-500/20 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="relative bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-6">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-white" />
          </button>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
              <Sparkles className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white">ChozAI+</h2>
          </div>
          <p className="text-purple-100 text-sm">Подписка и пополнение OpenRouter</p>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          {/* Subscription Plan */}
          <div className="bg-gradient-to-br from-purple-900/30 to-blue-900/30 border border-purple-500/30 rounded-xl p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="text-xl font-bold text-white mb-1">Подписка ChozAI+</h3>
                <p className="text-gray-400 text-xs">Облачная синхронизация и приоритет</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-white">59₽</div>
                <div className="text-xs text-gray-400">в месяц</div>
              </div>
            </div>
            <ul className="space-y-1.5">
              {[
                'Облачная синхронизация чатов',
                'Доступ с любого устройства',
                'Приоритетная поддержка',
                'Расширенная память AI'
              ].map((feature, i) => (
                <li key={i} className="flex items-center gap-2 text-gray-300">
                  <Check className="w-3.5 h-3.5 text-green-400 flex-shrink-0" />
                  <span className="text-xs">{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Credits */}
          <div className="bg-gradient-to-br from-blue-900/30 to-cyan-900/30 border border-blue-500/30 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-5 h-5 text-yellow-400" />
              <h3 className="text-lg font-bold text-white">Пополнение OpenRouter</h3>
            </div>
            <p className="text-gray-400 text-xs mb-3">
              Выгодный курс для пополнения баланса OpenRouter
            </p>
            
            {/* Pricing */}
            <div className="space-y-2">
              <div className="bg-gray-800/70 border border-gray-700 rounded-lg p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-white font-semibold text-sm">Обычный курс:</span>
                  <span className="text-gray-300 text-sm">110₽ = $1</span>
                </div>
                <p className="text-xs text-gray-500">Для всех пользователей</p>
              </div>
              
              <div className="bg-gradient-to-r from-purple-900/50 to-blue-900/50 border border-purple-500/50 rounded-lg p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-white font-semibold text-sm">С подпиской ChozAI+:</span>
                  <span className="text-green-400 font-bold text-sm">100₽ = $1</span>
                </div>
                <p className="text-xs text-purple-200">Экономия 10₽ с каждого доллара! ⭐</p>
              </div>
            </div>
          </div>

          {/* Payment Button */}
          <div className="space-y-3">
            <button
              onClick={() => setShowPaymentInstructions(true)}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-3.5 rounded-xl transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
            >
              <CreditCard className="w-5 h-5" />
              Оплатить
              <ArrowRight className="w-5 h-5" />
            </button>
            
            <button
              onClick={onClose}
              className="w-full bg-gray-800 hover:bg-gray-700 text-gray-300 font-semibold py-3 rounded-xl transition-colors"
            >
              Позже
            </button>
          </div>

          <div className="text-xs text-center space-y-1">
            <p className="text-gray-500">* Обработка платежей до 24 часов</p>
            <p className="text-gray-600">
              Поддержка: <a href="https://t.me/Gleeshk" target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:text-purple-300">Telegram @Gleeshk</a> или <a href="https://app.chozachat.xyz" target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:text-purple-300">Chozachat @glshk_dev</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

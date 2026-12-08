import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Film, User, Mail, Lock, ArrowRight, AlertCircle } from 'lucide-react';
import { requireSupabase } from '../lib/supabase';
import { getCurrentProfile } from '../lib/accountStore';

export const AuthPage = ({ onLoginSuccess, onCancel }) => {
  const { t } = useLanguage();
  const [isRegister, setIsRegister] = useState(false);
  
  // Поля форми
  const [loginInput, setLoginInput] = useState(''); // Для логіну: email або username
  const [username, setUsername] = useState('');     // Для реєстрації: нікнейм
  const [email, setEmail] = useState('');           // Для реєстрації: пошта
  const [password, setPassword] = useState('');     // Пароль
  
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const client = requireSupabase();
      let authUser;
      if (isRegister) {
      const trimmedUsername = username.trim();
      const trimmedEmail = email.trim().toLowerCase();

      if (!trimmedUsername || !trimmedEmail || !password) {
        setError(t('Будь ласка, заповніть усі поля'));
        return;
      }
      if (trimmedUsername.length < 3 || trimmedUsername.length > 30) {
        setError(t('Нікнейм має містити від 3 до 30 символів'));
        return;
      }
      if (password.length < 6) {
        setError(t('Пароль має містити щонайменше 6 символів'));
        return;
      }
      const { data: matches, error: lookupError } = await client.from('profiles').select('id').ilike('username', trimmedUsername).limit(1);
      if (lookupError) throw lookupError;
      if (matches.length) {
        setError(t('Цей нікнейм уже зайнятий. Оберіть інший!'));
        return;
      }
      const { data, error: authError } = await client.auth.signUp({
        email: trimmedEmail, password,
        options: { data: { username: trimmedUsername } },
      });
      if (authError) throw authError;
      if (!data.session) {
        setError(t('Перевірте пошту для підтвердження реєстрації або вимкніть Confirm email у Supabase Auth.'));
        return;
      }
      authUser = data.user;
      } else {
      const trimmedEmail = loginInput.trim().toLowerCase();
      if (!trimmedEmail || !password) {
        setError(t('Введіть email та пароль'));
        return;
      }
      const { data, error: authError } = await client.auth.signInWithPassword({ email: trimmedEmail, password });
      if (authError) throw authError;
      authUser = data.user;
      }
      onLoginSuccess(await getCurrentProfile(authUser));
    } catch (authError) {
      setError(authError.message || t('Не вдалося увійти. Спробуйте ще раз.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 font-sans animate-fadeIn">
      <div className="bg-light-surface dark:bg-dark-surface p-6 sm:p-8 rounded-md border border-light-border dark:border-dark-border shadow-xl space-y-6">
        
        {/* Заголовок */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xs bg-dark-accent text-slate-950 font-bold mb-1">
            <Film className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-heading font-bold uppercase tracking-wider text-light-textPrimary dark:text-dark-textPrimary">
            {t(isRegister ? 'Реєстрація в Plota' : 'Вхід в акаунт')}
          </h1>
          <p className="text-xs text-light-textSecondary dark:text-dark-textSecondary">
            {isRegister
              ? t('Створіть свій унікальний профіль для оцінок та рецензій')
              : t('Увійдіть за допомогою електронної пошти')}
          </p>
        </div>

        {/* Повідомлення про помилку */}
        {error && (
          <div className="p-3 bg-red-900/20 border border-red-800 text-red-400 text-xs font-sans flex items-center gap-2 rounded-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Форма */}
        <form onSubmit={handleAuthSubmit} className="space-y-4">
          {isRegister ? (
            <>
              {/* Нікнейм */}
              <div className="space-y-1">
                <label className="text-[11px] font-sans font-bold uppercase tracking-wider text-light-textSecondary dark:text-dark-textSecondary">
                  {t('Нікнейм (унікальний)')}
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-light-textSecondary dark:text-dark-textSecondary" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={t('наприклад: movie_geek')}
                    className="w-full pl-9 pr-3 py-2 text-xs font-sans bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border rounded-xs text-light-textPrimary dark:text-dark-textPrimary focus:outline-none focus:border-dark-accent"
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-1">
                <label className="text-[11px] font-sans font-bold uppercase tracking-wider text-light-textSecondary dark:text-dark-textSecondary">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-light-textSecondary dark:text-dark-textSecondary" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="user@example.com"
                    className="w-full pl-9 pr-3 py-2 text-xs font-sans bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border rounded-xs text-light-textPrimary dark:text-dark-textPrimary focus:outline-none focus:border-dark-accent"
                    required
                  />
                </div>
              </div>
            </>
          ) : (
            /* Вхід через email */
            <div className="space-y-1">
              <label className="text-[11px] font-sans font-bold uppercase tracking-wider text-light-textSecondary dark:text-dark-textSecondary">
                Email
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-light-textSecondary dark:text-dark-textSecondary" />
                <input
                  type="email"
                  value={loginInput}
                  onChange={(e) => setLoginInput(e.target.value)}
                  placeholder="user@example.com"
                  className="w-full pl-9 pr-3 py-2 text-xs font-sans bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border rounded-xs text-light-textPrimary dark:text-dark-textPrimary focus:outline-none focus:border-dark-accent"
                  required
                />
              </div>
            </div>
          )}

          {/* Пароль */}
          <div className="space-y-1">
            <label className="text-[11px] font-sans font-bold uppercase tracking-wider text-light-textSecondary dark:text-dark-textSecondary">
              {t('Пароль')}
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-light-textSecondary dark:text-dark-textSecondary" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('Введіть пароль...')}
                className="w-full pl-9 pr-3 py-2 text-xs font-sans bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border rounded-xs text-light-textPrimary dark:text-dark-textPrimary focus:outline-none focus:border-dark-accent"
                required
              />
            </div>
          </div>

          {/* Кнопка відправки */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xs bg-dark-accent text-slate-950 text-xs font-sans font-bold uppercase hover:opacity-90 transition-opacity cursor-pointer pt-3"
          >
            <span>{t(isRegister ? 'Зареєструватися' : 'Увійти')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Перемикач Реєстрація / Вхід */}
        <div className="pt-2 border-t border-light-border dark:border-dark-border text-center flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError('');
            }}
            className="text-xs text-light-textSecondary dark:text-dark-textSecondary hover:text-dark-accent transition-colors cursor-pointer font-sans"
          >
            {isRegister
              ? t('Вже є акаунт? Увійти')
              : t('Немає акаунта? Зареєструватися')}
          </button>

          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="text-[11px] text-light-textSecondary dark:text-dark-textSecondary hover:underline cursor-pointer"
            >
              {t('Скасувати')}
            </button>
          )}
        </div>

      </div>
    </div>
  );
};

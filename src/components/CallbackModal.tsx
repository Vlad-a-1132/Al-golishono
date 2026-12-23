"use client";

import { useEffect, useRef, useState, FormEvent } from "react";
import Image from "next/image";
import { clinicWorkingHours } from '@/data/clinic-hours';

export default function CallbackModal() {
  const [isOpen, setIsOpen] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");
  const [consent, setConsent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{ type: 'success' | 'error' | null; message: string }>({ type: null, message: '' });

  useEffect(() => {
    const timer = setTimeout(() => setIsOpen(true), 10000); // 10s after load
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButton.current?.focus({ preventScroll: true });
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setIsOpen(false); return; }
      if (event.key !== 'Tab') return;
      const controls = Array.from(dialog.current?.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), input:not(:disabled):not([tabindex="-1"])') || []);
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, [isOpen]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!phone.trim()) {
      setSubmitStatus({ type: 'error', message: 'Пожалуйста, укажите телефон' });
      return;
    }

    if (!consent) {
      setSubmitStatus({ type: 'error', message: 'Необходимо согласие на обработку персональных данных' });
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus({ type: null, message: '' });

    try {
      const response = await fetch('/api/appointment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          source: "callback_modal",
          pageUrl: window.location.pathname,
          website,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSubmitStatus({ type: 'success', message: 'Заявка успешно отправлена! Мы свяжемся с вами в ближайшее время.' });
        setName("");
        setPhone("");
        setConsent(false);
        // Закрываем модальное окно через 2 секунды
        setTimeout(() => {
          setIsOpen(false);
        }, 2000);
      } else {
        setSubmitStatus({ type: 'error', message: data.error || 'Произошла ошибка при отправке' });
      }
    } catch (error) {
      console.error('Ошибка:', error);
      setSubmitStatus({ type: 'error', message: 'Произошла ошибка при отправке. Попробуйте позже.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-3 md:p-6" onClick={event => { if (event.target === event.currentTarget) setIsOpen(false); }}>
      {/* Modal */}
      <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="callback-title" className="callback-dialog relative flex w-full max-w-[680px] flex-col overflow-hidden rounded-lg bg-white shadow-2xl">
        {/* Close */}
        <button
          ref={closeButton}
          type="button"
          aria-label="Закрыть"
          onClick={() => setIsOpen(false)}
          className="absolute right-3 top-3 z-10 grid h-11 w-11 place-items-center rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Header line with logo imitation */}
        <div className="flex shrink-0 items-center gap-3 px-5 pb-3 pt-5 pr-16 md:px-8 md:pr-20">
          <Image src="/images/icons/altamed-golicyno3.png" alt="Альтамед Голицыно" width={140} height={140} className="object-contain" />
        </div>

        <div className="min-h-0 overflow-y-auto overscroll-contain px-5 pb-6 md:px-8 md:pb-10">
          <div className="mx-auto mt-2 max-w-[580px] rounded-lg bg-emerald-50/60 p-4 md:p-8">
            <h3 id="callback-title" className="text-center text-xl md:text-2xl font-bold text-gray-900 leading-snug">
              Заказать обратный звонок
              <br className="hidden md:block" /> для записи
            </h3>

            {/* Form */}
            <form onSubmit={handleSubmit} className="mt-4 md:mt-6 space-y-3 md:space-y-4">
              <input
                type="text"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="absolute opacity-0 pointer-events-none h-0 w-0 overflow-hidden"
              />
              {submitStatus.type && (
                <div className={`p-3 rounded-lg text-sm ${
                  submitStatus.type === 'success' 
                    ? 'bg-green-100 text-green-800 border border-green-300' 
                    : 'bg-red-100 text-red-800 border border-red-300'
                }`}>
                  {submitStatus.message}
                </div>
              )}
              
              <input
                type="text"
                placeholder="Ваше имя"
                aria-label="Ваше имя"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-11 md:h-12 rounded-full border border-emerald-100 bg-white px-4 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-300"
              />
              <input
                type="tel"
                aria-label="Ваш номер телефона"
                placeholder="Ваш номер телефона *"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="w-full h-11 md:h-12 rounded-full border border-emerald-100 bg-white px-4 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-300"
              />
              <label className="flex items-start gap-2 text-xs text-gray-600">
                <input 
                  type="checkbox" 
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 shrink-0 rounded border-gray-300"
                />
                <span>Я согласен(а) на обработку <a className="underline" href="/consent" target="_blank" rel="noopener noreferrer">персональных данных</a></span>
              </label>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-12 md:h-12 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base md:text-lg shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Отправка...' : 'Жду звонка'}
              </button>
            </form>

          

            <div className="my-4 text-center text-gray-500 text-sm">или</div>

            <div className="mx-auto max-w-sm bg-white rounded-2xl p-4 md:p-5 text-center border border-emerald-100">
              <div className="font-semibold text-gray-900 mb-3 md:mb-4 text-lg">Записаться по телефону</div>
              <a
                href="tel:+74959896480"
                className="inline-flex items-center justify-center gap-2 w-full h-12 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.362 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.574 2.81.7A2 2 0 0122 16.92z" />
                </svg>
                +7 (495) 989 64 80
              </a>
              <div className="mt-2 text-xs text-gray-500">{clinicWorkingHours}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}



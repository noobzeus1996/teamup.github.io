import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { ReportType } from '../types';

const REASONS = {
  bug: {
    fa: [
      'خطای نمایش یا چیدمان صفحه',
      'اختلال در ارسال پیام یا اعلان',
      'عملکرد نادرست دکمه یا فرم',
      'کندی یا خطای بارگذاری اطلاعات',
    ],
    en: [
      'UI layout or display issue',
      'Messaging or alert delivery issue',
      'Broken button or form behavior',
      'Slow or failed data loading',
    ],
  },
  abuse: {
    fa: [
      'توهین یا رفتار سمی در چت',
      'تقلب یا استفاده از چیت در بازی',
      'اسپم یا تبلیغات مزاحم',
      'پروفایل جعلی یا اطلاعات نادرست',
    ],
    en: [
      'Toxic behavior or harassment in chat',
      'Cheating or exploiting in-game',
      'Spam or unwanted advertising',
      'Fake profile or misleading info',
    ],
  },
};

export function ReportModal() {
  const { lang, t, toDigits, reportModalOpen, reportModalType, closeReportModal, submitReport } = useApp();
  const [type, setType] = useState<ReportType>(reportModalType);
  const [reason, setReason] = useState<string>('');
  const [details, setDetails] = useState<string>('');
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [trackingCode, setTrackingCode] = useState<string>('RPT-4821');

  useEffect(() => {
    if (reportModalOpen) {
      setType(reportModalType);
      setSubmitted(false);
      setDetails('');
      setReason(REASONS[reportModalType][lang][0]);
    }
  }, [reportModalOpen, reportModalType, lang]);

  const handleSwitchType = (next: ReportType) => {
    setType(next);
    setReason(REASONS[next][lang][0]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!details.trim()) return;
    const code = submitReport(type, reason, details);
    setTrackingCode(code);
    setSubmitted(true);
  };

  const handleReset = () => {
    setDetails('');
    setSubmitted(false);
  };

  if (!reportModalOpen) return null;

  const reasonOptions = REASONS[type][lang];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
      className="fixed inset-0 z-50 bg-surface/80 backdrop-blur-sm flex items-center justify-center p-gutter-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeReportModal();
      }}
    >
      <div className="w-full max-w-[440px] bg-surface-card border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md shadow-2xl">
        {!submitted ? (
          <div className="flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-outline">
              <div className="flex items-center gap-gutter-sm">
                <span className="w-8 h-8 rounded bg-error-container text-on-error-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    flag
                  </span>
                </span>
                <h2 id="report-modal-title" className="font-title text-title-md text-on-surface">
                  {t('گزارش خطا یا رفتار نادرست', 'Report Bug or Misconduct')}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeReportModal}
                aria-label={t('بستن', 'Close')}
                className="w-8 h-8 rounded text-on-surface-secondary hover:text-on-surface hover:bg-surface-elevated inline-flex items-center justify-center transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <div
              className="grid grid-cols-2 gap-gutter-xs p-gutter-xs rounded bg-surface-secondary border border-outline"
              role="tablist"
              aria-label={t('نوع گزارش', 'Report Type')}
            >
              <button
                type="button"
                role="tab"
                aria-selected={type === 'bug'}
                onClick={() => handleSwitchType('bug')}
                className={`min-h-[36px] px-gutter-sm py-gutter-xs rounded-sm inline-flex items-center justify-center gap-gutter-xs transition-colors duration-state-change ${
                  type === 'bug'
                    ? 'bg-surface-elevated text-on-surface'
                    : 'bg-transparent text-on-surface-secondary hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[16px] text-warning" aria-hidden="true">
                  bug_report
                </span>
                <span className="font-label text-label-md">{t('خطای فنی', 'Technical Bug')}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={type === 'abuse'}
                onClick={() => handleSwitchType('abuse')}
                className={`min-h-[36px] px-gutter-sm py-gutter-xs rounded-sm inline-flex items-center justify-center gap-gutter-xs transition-colors duration-state-change ${
                  type === 'abuse'
                    ? 'bg-surface-elevated text-on-surface'
                    : 'bg-transparent text-on-surface-secondary hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[16px] text-error" aria-hidden="true">
                  gavel
                </span>
                <span className="font-label text-label-md">{t('رفتار نادرست', 'Misconduct')}</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-sm">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  {t('موضوع گزارش', 'Report Topic')}
                </span>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full min-h-[40px] px-gutter-md py-gutter-xs rounded bg-surface-secondary text-on-surface border border-outline focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none text-body-md"
                >
                  {reasonOptions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  {t('توضیحات کوتاه', 'Short Description')}
                </span>
                <textarea
                  rows={3}
                  required
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder={t(
                    'شرح مختصر خطا یا رفتار مشاهده‌شده را بنویسید...',
                    'Briefly describe the bug or behavior...'
                  )}
                  className="w-full px-gutter-md py-gutter-sm rounded bg-surface-secondary text-on-surface border border-outline placeholder:text-on-surface-secondary focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none text-body-md resize-none"
                />
              </label>

              <div className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
                <button
                  type="button"
                  onClick={closeReportModal}
                  className="min-h-10 px-gutter-md py-gutter-xs rounded bg-surface-elevated text-on-surface-secondary border border-outline hover:text-on-surface transition-colors duration-state-change"
                >
                  <span className="font-label text-label-md">{t('انصراف', 'Cancel')}</span>
                </button>
                <button
                  type="submit"
                  className="min-h-10 px-gutter-md py-gutter-xs rounded bg-error text-on-error inline-flex items-center gap-gutter-xs hover:opacity-90 transition-opacity duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    send
                  </span>
                  <span className="font-label text-label-md">{t('ارسال گزارش', 'Submit Report')}</span>
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center gap-gutter-sm py-gutter-sm">
            <span className="w-11 h-11 rounded-full bg-success-container text-on-success-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                check_circle
              </span>
            </span>
            <h3 className="font-title text-title-md text-on-surface">
              {t('گزارش شما ثبت شد', 'Report Submitted')}
            </h3>
            <p className="font-body text-body-sm text-on-surface-secondary">
              {t(
                'تیم بررسی TEAMUP این مورد را با کد پیگیری',
                'TEAMUP moderation will review this under tracking ID'
              )}{' '}
              <span className="text-on-surface tabular-nums">#{toDigits(trackingCode)}</span>{' '}
              {t('بررسی خواهد کرد.', 'soon.')}
            </p>
            <div className="flex items-center gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                onClick={handleReset}
                className="min-h-[36px] px-gutter-md py-gutter-xs rounded bg-surface-elevated text-on-surface border border-outline hover:border-primary transition-colors duration-state-change"
              >
                <span className="font-label text-label-md">{t('گزارش جدید', 'New Report')}</span>
              </button>
              <button
                type="button"
                onClick={closeReportModal}
                className="min-h-[36px] px-gutter-md py-gutter-xs rounded bg-primary text-on-primary hover:opacity-90 transition-opacity duration-state-change"
              >
                <span className="font-label text-label-md">{t('بستن', 'Close')}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

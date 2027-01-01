import React, { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Mail, MapPin, Send } from 'lucide-react';
import { FaqAccordion } from '../components/interactive/FaqAccordion';
import { getFaqItems } from '../data/faqData';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLocale } from '../hooks/useLocale';
import { contactService } from '../services/contactService';

export const ContactPage: React.FC = () => {
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const { locale, pathFor } = useLocale();
  const isEn = locale === 'en';
  const faqItems = getFaqItems(locale);

  const contactSchema = useMemo(
    () =>
      z.object({
        name: z
          .string()
          .trim()
          .min(2, isEn ? 'Name must be at least 2 characters' : 'Nama minimal 2 karakter')
          .max(80),
        email: z
          .string()
          .trim()
          .email(isEn ? 'Enter a valid email address' : 'Masukkan alamat email yang valid')
          .max(120),
        subject: z
          .string()
          .trim()
          .min(4, isEn ? 'Subject must be at least 4 characters' : 'Subjek minimal 4 karakter')
          .max(120),
        message: z
          .string()
          .trim()
          .min(12, isEn ? 'Message must be at least 12 characters' : 'Pesan minimal 12 karakter')
          .max(2000),
        website: z.string().max(100).optional(),
      }),
    [isEn],
  );

  type ContactFormValues = z.infer<typeof contactSchema>;

  useDocumentMeta({
    title: isEn ? 'FAQ & Contact Us | PRENOVIA' : 'FAQ & Hubungi Kami | PRENOVIA',
    description: isEn
      ? 'Find answers to common PRENOVIA questions or send a message directly to our support team.'
      : 'Temukan jawaban atas pertanyaan umum mengenai PRENOVIA atau kirimkan pesan langsung kepada tim dukungan kami.',
    canonicalPath: pathFor('contact'),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: '',
      email: '',
      subject: '',
      message: '',
      website: '',
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    setSubmitError(null);
    setSubmittedNotice(null);
    try {
      const res = await contactService.submit(values);
      setSubmittedNotice(
        res.message ||
          (isEn
            ? 'Thank you—your message has been received and our team will reply shortly.'
            : 'Terima kasih, pesan Anda telah kami terima dan akan segera kami balas.'),
      );
      reset();
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to send message.'
            : 'Gagal mengirim pesan.',
      );
    }
  };

  return (
    <div className="bg-[#F9F6F2] py-14 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.14em] font-ui font-medium text-[#9E5863]">
                {isEn ? 'Contact PRENOVIA' : 'Hubungi PRENOVIA'}
              </p>
              <h1 className="font-editorial text-4xl font-semibold text-[#51464B] leading-tight">
                {isEn
                  ? 'We’re Here to Listen and Help.'
                  : 'Kami Siap Mendengarkan Kebutuhan Anda.'}
              </h1>
              <p className="text-base text-[#51464B]/85 leading-relaxed">
                {isEn
                  ? 'Send questions about your account, suggestions for educational articles, or partnership inquiries.'
                  : 'Kirimkan pertanyaan seputar penggunaan aplikasi, masukan artikel edukasi, atau kebutuhan kerja sama melalui formulir di samping.'}
              </p>
            </div>

            <div className="p-6 rounded-[1.75rem] bg-white border border-[#E6DED8] space-y-4 text-sm text-[#51464B]/85">
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#9E5863] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#51464B]">
                    {isEn ? 'Official Email' : 'Email Resmi'}
                  </p>
                  <p>halo@prenovia.id</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#9E5863] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#51464B]">
                    {isEn ? 'Operations Office' : 'Kantor Operasional'}
                  </p>
                  <p>Jakarta, Indonesia</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="p-7 sm:p-9 rounded-[2rem] bg-white border border-[#E6DED8] space-y-5"
            >
              <h2 className="font-editorial text-2xl font-semibold text-[#51464B]">
                {isEn ? 'Send a Message' : 'Formulir Pesan'}
              </h2>

              {submittedNotice && (
                <div
                  role="status"
                  className="p-4 rounded-2xl bg-[#F5EBED] border border-[#D9A0A9] flex items-start gap-2.5 text-sm text-[#51464B]"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#9E5863] shrink-0 mt-0.5" />
                  <span>{submittedNotice}</span>
                </div>
              )}

              {submitError && (
                <div role="alert" className="p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-900">
                  {submitError}
                </div>
              )}

              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input id="contact-website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-medium text-[#51464B] mb-1.5">
                    {isEn ? 'Full Name' : 'Nama Lengkap'}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    placeholder={isEn ? 'Your name' : 'Nama Anda'}
                    {...register('name')}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] bg-[#F9F6F2]/40 focus:border-[#9E5863] outline-none"
                  />
                  {errors.name && (
                    <p className="text-xs text-[#9E5863] mt-1">{errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-sm font-medium text-[#51464B] mb-1.5">
                    {isEn ? 'Email Address' : 'Alamat Email'}
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    placeholder="name@email.com"
                    {...register('email')}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] bg-[#F9F6F2]/40 focus:border-[#9E5863] outline-none"
                  />
                  {errors.email && (
                    <p className="text-xs text-[#9E5863] mt-1">{errors.email.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-sm font-medium text-[#51464B] mb-1.5">
                  {isEn ? 'Subject' : 'Subjek'}
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  placeholder={isEn ? 'Topic of your message' : 'Topik pesan Anda'}
                  {...register('subject')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] bg-[#F9F6F2]/40 focus:border-[#9E5863] outline-none"
                />
                {errors.subject && (
                  <p className="text-xs text-[#9E5863] mt-1">{errors.subject.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-sm font-medium text-[#51464B] mb-1.5">
                  {isEn ? 'Message' : 'Pesan'}
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  placeholder={isEn ? 'Write your question or feedback...' : 'Tuliskan pertanyaan atau masukan Anda...'}
                  {...register('message')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] bg-[#F9F6F2]/40 focus:border-[#9E5863] outline-none"
                />
                {errors.message && (
                  <p className="text-xs text-[#9E5863] mt-1">{errors.message.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#9E5863] hover:bg-[#854650] text-white font-ui text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>
                  {isSubmitting
                    ? isEn
                      ? 'Sending...'
                      : 'Mengirim Pesan...'
                    : isEn
                      ? 'Send Message'
                      : 'Kirim Pesan'}
                </span>
              </button>
            </form>
          </div>
        </div>

        <section className="pt-8 border-t border-[#E6DED8] max-w-4xl mx-auto space-y-6">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.14em] font-ui font-medium text-[#9E5863]">
              {isEn ? 'Interactive FAQ' : 'FAQ Interaktif'}
            </p>
            <h2 className="font-editorial text-3xl font-semibold text-[#51464B]">
              {isEn ? 'Frequently Asked Questions' : 'Pertanyaan yang Sering Diajukan'}
            </h2>
          </div>
          <FaqAccordion items={faqItems} />
        </section>
      </div>
    </div>
  );
};

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { POLICY_PAGES } from '@/lib/seed-data';
import ContactFormClient from '@/components/ContactFormClient';

export default async function InfoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (slug === 'contact') {
    return (
      <div className="vardora-shell py-4">
        <div className="cream-panel rounded-[26px] p-6 sm:p-10 border border-[#e3c78d]/75 max-w-4xl mx-auto space-y-6">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9c5a08] hover:underline mb-3"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Home
            </Link>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2c1606]">
              Contact Us
            </h1>
            <p className="text-sm text-[#6a4423] mt-1">
              Questions about age recommendations, gift wrapping, or an existing order? We&apos;re here to help.
            </p>
          </div>
          <ContactFormClient />
        </div>
      </div>
    );
  }

  const page = POLICY_PAGES[slug] ?? POLICY_PAGES.about;

  return (
    <div className="vardora-shell py-4">
      <div className="cream-panel rounded-[26px] p-6 sm:p-10 border border-[#e3c78d]/75 max-w-3xl mx-auto space-y-6">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9c5a08] hover:underline mb-3"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </Link>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2c1606]">
            {page.title}
          </h1>
          <p className="text-base text-[#6a4423] mt-1.5">{page.subtitle}</p>
        </div>

        <div className="space-y-5 pt-2 border-t border-[#d6b26a]/45">
          {page.sections.map((section) => (
            <section key={section.heading} className="space-y-1.5">
              <h2 className="font-display text-xl font-bold text-[#2c1606]">
                {section.heading}
              </h2>
              <p className="text-[15px] leading-relaxed text-[#44260e]">{section.body}</p>
            </section>
          ))}
        </div>

        <div className="pt-4 border-t border-[#d6b26a]/45 flex flex-wrap items-center gap-3">
          <Link href="/shop" className="gold-btn rounded-full px-6 py-2.5 text-sm font-extrabold">
            Explore Toys
          </Link>
          <Link
            href="/info/contact"
            className="rounded-full px-6 py-2.5 text-sm font-bold border border-[#d6b26a] text-[#2c1606] hover:bg-[#f5e5c2]"
          >
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}

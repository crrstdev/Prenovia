import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FaqItem } from '../../types/prenovia';

interface FaqAccordionProps {
  items: FaqItem[];
}

export const FaqAccordion: React.FC<FaqAccordionProps> = ({ items }) => {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="divide-y divide-[#E6DED8] border-y border-[#E6DED8]">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id} className="py-4">
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={`faq-panel-${item.id}`}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="w-full flex items-center justify-between gap-4 text-left py-2 cursor-pointer group"
            >
              <div>
                <span className="block text-xs font-ui text-[#9E5863] mb-0.5">{item.category}</span>
                <span className="font-editorial text-lg font-medium text-[#51464B] group-hover:text-[#9E5863] transition-colors">
                  {item.question}
                </span>
              </div>
              <ChevronDown
                className={`w-5 h-5 text-[#898184] shrink-0 transition-transform duration-200 ${
                  isOpen ? 'rotate-180 text-[#9E5863]' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div
                id={`faq-panel-${item.id}`}
                className="pt-2 pb-2 pr-8 text-sm sm:text-base text-[#51464B]/85 leading-relaxed"
              >
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

import React from 'react';
import { MapPin, MessageCircle, Phone } from 'lucide-react';
import { Advisor, SiteContent } from '../types/portal';
import { getInitials, sanitizeImageUrl, sanitizePhoneForTel } from '../lib/imageUtils';
import { buildWhatsAppHref } from './WhatsAppButton';

interface TeamSectionProps {
  advisors: Advisor[];
  siteContent: SiteContent;
}

export const TeamSection: React.FC<TeamSectionProps> = ({ advisors, siteContent }) => {
  const activeAdvisors = advisors.filter((a) => a.active);
  if (activeAdvisors.length === 0) return null;

  return (
    <section id="equipo" className="py-14 sm:py-20 lg:py-24 bg-white border-t border-[#E6E2E8]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="max-w-2xl mb-10 sm:mb-12">
          <p className="text-xs uppercase tracking-[0.22em] text-[#892B84] font-semibold">
            {siteContent.teamKicker || 'Nuestro Equipo'}
          </p>
          <h2 className="mt-3 text-3xl lg:text-4xl font-medium tracking-tight text-[#161513] [text-wrap:balance]">
            {siteContent.teamHeading || 'Asesoras certificadas a tu lado'}
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#57534E]">
            {siteContent.teamSubtitle ||
              'Especialistas en patrimonio residencial, terrenos de inversión y traspasos comerciales con atención personalizada y discreta.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeAdvisors.map((adv) => {
            const safeAvatar = sanitizeImageUrl(adv.avatarUrl);
            const telClean = sanitizePhoneForTel(adv.phone);
            const waClean = adv.phone.replace(/\D/g, '');
            const waPhone =
              waClean.length === 10 ? `52${waClean}` : waClean;

            return (
              <article
                key={adv.id}
                className="bg-[#F9F8FA] border border-[#E6E2E8] flex flex-col justify-between transition-colors hover:border-[#892B84]/50"
              >
                <div className="p-6 space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="w-20 h-20 shrink-0 border border-[#E6E2E8] bg-white overflow-hidden flex items-center justify-center">
                      {safeAvatar ? (
                        <img
                          src={safeAvatar}
                          alt={adv.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="font-editorial text-2xl font-medium text-[#892B84]">
                          {getInitials(adv.name)}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-semibold text-[#161513] leading-snug">
                        {adv.name}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-[#892B84]">{adv.role}</p>
                      {adv.license && (
                        <p className="mt-1 font-mono text-[11px] text-[#57534E]">
                          {adv.license}
                        </p>
                      )}
                    </div>
                  </div>

                  {adv.bio && (
                    <p className="text-xs leading-relaxed text-[#57534E] line-clamp-3">
                      {adv.bio}
                    </p>
                  )}

                  {adv.zone && (
                    <p className="inline-flex items-center gap-1.5 text-xs text-[#57534E]">
                      <MapPin className="w-3.5 h-3.5 text-[#892B84] shrink-0" />
                      <span className="truncate">{adv.zone}</span>
                    </p>
                  )}
                </div>

                {(telClean || waPhone.length >= 10) && (
                  <div className="px-6 py-3.5 border-t border-[#E6E2E8] bg-white flex items-center gap-2.5">
                    {waPhone.length >= 10 && (
                      <a
                        href={buildWhatsAppHref(
                          waPhone,
                          `Hola ${adv.name}, me gustaría recibir asesoría inmobiliaria.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-2 px-3 bg-[#F0FDF4] border border-[#16A34A]/35 text-[#15803D] hover:bg-[#16A34A] hover:text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    )}
                    {telClean && (
                      <a
                        href={`tel:${telClean}`}
                        className="flex-1 py-2 px-3 border border-[#E6E2E8] text-[#161513] hover:border-[#892B84] hover:text-[#892B84] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Llamar</span>
                      </a>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

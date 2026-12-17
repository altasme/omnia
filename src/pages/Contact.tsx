import { Globe, Mail, MessageCircle, MessagesSquare, Phone } from "lucide-react";
import { ORG, SEO } from "../data/content";
import { getChannels } from "../lib/cta";
import { track } from "../lib/analytics";
import { Seo } from "../components/layout/Seo";
import { PageHero } from "../components/sections/HeroSection";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import type { ChannelId } from "../data/types";

const ICONS: Record<ChannelId, typeof Mail> = { messenger: MessageCircle, whatsapp: MessagesSquare, phone: Phone, email: Mail, facebook: Globe };

export function Component() {
  const channels = getChannels();
  return (
    <>
      <Seo {...SEO.pages.contact} path="/contact" />
      <PageHero eyebrow="CONTACT" title="Let's Connect.">Reach us through any channel below. We would be glad to hear from you.</PageHero>
      <section className="bg-white">
        <div className="container-x section grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {channels.length === 0 ? (
              <EmptyState title="Contact details are coming soon." body="Our contact channels are being set up. Please check back shortly." />
            ) : (
              <ul className="grid gap-4 sm:grid-cols-2">
                {channels.map((c) => {
                  const Icon = ICONS[c.id];
                  return (
                    <li key={c.id}>
                      <Button href={c.href} external={c.external} variant="outline" className="w-full justify-start !px-5" onClick={() => track("inquiry_click", { channel: c.id })}><Icon size={20} strokeWidth={1.5} /> {c.label}</Button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          <aside className="lg:col-span-4 lg:col-start-9">
            <div className="rounded-brand bg-pale-green p-6">
              <h2 className="text-2xl">Please note</h2>
              <p className="mt-3 text-charcoal/85">Please do not send medical histories or prescription details through any channel. For medical questions, speak with a licensed health professional.</p>
            </div>
            {ORG.address && <p className="mt-6 text-charcoal/85">{ORG.address}</p>}
          </aside>
        </div>
      </section>
    </>
  );
}

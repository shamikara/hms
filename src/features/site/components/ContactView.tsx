"use client";

import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { Mail, Phone, MapPin, Clock, Car } from "lucide-react";
import { SITE } from "@/lib/seo/site";
import type { ContactValues } from "@/features/site/validations/site.schema";
import { ContactJourney } from "./ContactJourney";

/** The contact page body: the contact journey and the house's details. */
export function ContactView({ contact }: { contact: ContactValues }) {
  return (
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative py-20 px-6 sm:px-8 lg:px-16 bg-gradient-to-b from-stone-900 via-stone-950 to-stone-950 border-b border-stone-850">
          <div className="max-w-4xl mx-auto text-center space-y-4">
            <ScrollReveal delay={0.1}>
              <span className="text-emerald-400 font-medium tracking-widest uppercase text-xs font-mono block">
                Front Desk 7:00am &ndash; 7:00pm
              </span>
            </ScrollReveal>
            <ScrollReveal delay={0.2}>
              <h1 className="text-4xl sm:text-6xl font-serif text-white leading-tight">
                Talk to Us
              </h1>
            </ScrollReveal>
            <ScrollReveal delay={0.3}>
              <p className="text-stone-400 text-sm sm:text-base max-w-xl mx-auto">
                Phone or WhatsApp is the fastest way to reach the house. The team speak English.
              </p>
            </ScrollReveal>
          </div>
        </section>

        <section className="py-20 px-6 sm:px-8 lg:px-16 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* The contact journey: one question at a time, a jeep along the trail */}
          <div className="lg:col-span-7">
            <ContactJourney contact={contact} />
          </div>

          {/* Direct details */}
          <div className="lg:col-span-5 space-y-8">
            <div className="bg-stone-900/60 p-8 rounded-2xl border border-stone-800 space-y-6">
              <h3 className="text-xl font-serif text-white">Direct Contacts</h3>

              <div className="space-y-4 text-xs">
                <div className="flex items-start space-x-3.5">
                  <MapPin className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-stone-200 block mb-0.5">Address</strong>
                    <span className="text-stone-400">
                      {contact.street}, {contact.locality} {contact.postalCode},{" "}
                      {contact.region}, Sri Lanka
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-3.5">
                  <Phone className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <strong className="text-stone-200 block mb-0.5">Phone &amp; WhatsApp</strong>
                    <a href={`tel:${contact.phone}`} className="text-stone-400 hover:text-emerald-400 transition-colors">
                      {contact.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-center space-x-3.5">
                  <Mail className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <strong className="text-stone-200 block mb-0.5">Email</strong>
                    <a href={`mailto:${contact.email}`} className="text-stone-400 hover:text-emerald-400 transition-colors">
                      {contact.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-center space-x-3.5">
                  <Clock className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <strong className="text-stone-200 block mb-0.5">Front Desk Hours</strong>
                    <span className="text-stone-400">7:00am to 7:00pm daily</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Getting here */}
            <div className="bg-stone-900/60 p-8 rounded-2xl border border-stone-800 space-y-4">
              <h3 className="text-lg font-serif text-white">Getting Here</h3>

              <div className="p-3.5 rounded-xl bg-stone-950 border border-stone-800 flex items-start space-x-3 text-xs">
                <Car className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-stone-200 block">By Road from Colombo</strong>
                  <p className="text-stone-400 mt-0.5">
                    Roughly four to five hours from Bandaranaike International Airport (CMB),
                    depending on traffic. There is free private parking on site.
                  </p>
                </div>
              </div>

              <p className="text-xs text-stone-400 leading-relaxed">
                Ask us when you book and we will talk you through the best route, or help you find a
                driver for the trip down.
              </p>
            </div>
          </div>
        </section>

        {/* Map Section */}
        <section className="h-[400px] w-full border-t border-stone-800 relative">
          <iframe
            title="Map showing the location of Lily Safari Resort"
            src={`https://maps.google.com/maps?q=${SITE.geo.latitude},${SITE.geo.longitude}&z=15&output=embed`}
            className="w-full h-full border-0 grayscale contrast-[1.05] transition-[filter] duration-500 hover:grayscale-0 focus:grayscale-0"
            allowFullScreen={true}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </section>
      </main>
  );
}

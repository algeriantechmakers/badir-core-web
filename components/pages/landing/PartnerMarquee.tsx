"use client";
import { Partner } from "@/types/Statics";
import { Building } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const PartnerMarquee = ({ partners }: { partners: Partner[] }) => {
  return (
    <div
      className="wrapper flex-center bg-primary-400 max-w-full"
      style={{ "--number-marquee": partners.length } as React.CSSProperties}
    >
      {partners.map((partner, index) => {
        const logo = (
          <div className="bg-secondary-100 relative h-24 w-24 shrink-0 overflow-hidden rounded-full border border-gray-200 shadow-sm">
            {partner.imageSrc ? (
              <Image
                src={partner.imageSrc}
                alt={partner.name}
                fill
                sizes="96px"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <Building className="text-neutrals-500 h-8 w-8" />
              </div>
            )}
          </div>
        );

        return (
          <div
            className="item itemRight flex-center-column h-full items-center gap-2 py-1"
            style={{ "--position": index } as React.CSSProperties}
            key={`marquee-card-${index}`}
          >
            {partner.url ? (
              <Link href={partner.url} aria-label={partner.name}>
                {logo}
              </Link>
            ) : (
              logo
            )}
            <span className="text-neutrals-100 mt-2 block w-24 truncate text-center text-sm font-medium">
              {partner.name}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default PartnerMarquee;

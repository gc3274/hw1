import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Avatar from "@/components/Avatar";
import BlurText from "@/components/bits/BlurText";
import GlareTile from "@/components/fx/GlareTile";
import StatNumber from "@/components/fx/StatNumber";
import PageTransition from "@/components/PageTransition";
import PhotoMorph from "@/components/PhotoMorph";
import { button, card, focusRing } from "@/components/ui";
import { requireCompleteProfile } from "@/lib/dal";
import { getMyImages, type MyImage } from "@/lib/images";
import DeletePostButton from "./DeletePostButton";

export const metadata: Metadata = {
  title: "Dashboard",
};

// Server time is UTC; the campus clock is New York's
const formatDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "America/New_York",
}).format;

export default async function DashboardPage() {
  const { profile } = await requireCompleteProfile();
  const photos = await getMyImages();

  return (
    <PageTransition>
      <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:p-8">
        <div className="flex flex-wrap items-center gap-4">
          <Link
            href="/profile"
            aria-label="Edit profile"
            className={`shrink-0 rounded-full transition-opacity hover:opacity-80 motion-reduce:transition-none ${focusRing}`}
          >
            <Avatar src={profile.avatarUrl} name={profile.displayName} size={64} />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-lime">Members area</p>
            <BlurText
              as="h1"
              text={`Welcome back, ${profile.firstName}`}
              delay={80}
              className="font-display text-3xl font-bold tracking-tight wrap-anywhere"
            />
          </div>
          <Link href="/profile" className={button("ghost", "sm")}>
            Edit profile
          </Link>
        </div>

        <dl className="mt-8 grid grid-cols-3 gap-3">
          {[
            { label: "Posts", value: photos.length },
            { label: "Roasts posted", value: photos.reduce((n, p) => n + p.postedRoasts, 0) },
            { label: "Crowd score", value: photos.reduce((n, p) => n + p.totalScore, 0) },
          ].map((stat) => (
            <div key={stat.label} className={`${card} p-4`}>
              <dt className="text-xs text-muted sm:text-sm">{stat.label}</dt>
              <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums sm:text-3xl">
                <StatNumber value={stat.value} />
              </dd>
            </div>
          ))}
        </dl>

        <section aria-labelledby="photos-heading" className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="photos-heading" className="text-xl font-semibold">
              Your posts
            </h2>
            {photos.length > 0 && (
              <Link href="/new" className={button("primary", "sm")}>
                Get roasted
              </Link>
            )}
          </div>

          {photos.length === 0 ? (
            <div
              className={`${card} mt-4 flex flex-col gap-3 border-dashed p-4 sm:flex-row sm:items-center sm:justify-between`}
            >
              <div>
                <p className="font-semibold">Nothing roasted yet</p>
                <p className="mt-1 text-sm text-muted">
                  Post something you made. The critics roast it, and you choose which roasts go
                  public.
                </p>
              </div>
              <Link href="/new" className={button("primary", "sm")}>
                Get your first roast
              </Link>
            </div>
          ) : (
            <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {photos.map((photo) => (
                <li key={photo.id} className="group relative">
                  <PhotoTile photo={photo} />
                  <DeletePostButton imageId={photo.id} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </PageTransition>
  );
}

function PhotoTile({ photo }: { photo: MyImage }) {
  return (
    <Link href={`/images/${photo.id}`} className={`group block rounded-2xl ${focusRing}`}>
      <GlareTile>
        <div className="w-full">
          <PhotoMorph imageId={photo.id}>
            <div className="relative aspect-square bg-white/5">
              <Image
                src={photo.url}
                alt=""
                fill
                sizes="(min-width: 1024px) 320px, (min-width: 640px) 33vw, 50vw"
                className="object-cover"
              />
            </div>
          </PhotoMorph>
          <div className="px-3 py-2 text-sm">
            <p className="font-mono text-xs text-muted">{formatDate(new Date(photo.createdAt))}</p>
            <p className="mt-0.5 font-medium tabular-nums">
              {photo.postedRoasts} of {photo.totalRoasts} roasts posted · score {photo.totalScore}
            </p>
          </div>
        </div>
      </GlareTile>
    </Link>
  );
}

import Image from "next/image";
import Link from "next/link";
import { PiBed, PiCompass, PiGoggles, PiStarFill, PiSunHorizon } from "react-icons/pi";
import { Carousel } from "@/components/carousel";
import { DestinationCard } from "@/components/destination-card";
import { Newsletter } from "@/components/newsletter";
import { PostCard } from "@/components/post-card";
import { TripFinder } from "@/components/trip-finder";
import { YearGrid } from "@/components/year-grid";
import { destinations } from "@/content/destinations";
import { experiences } from "@/content/experiences";
import { postsByDate } from "@/content/posts";
import { stays } from "@/content/stays";
import boats from "@/images/boats-beach.webp";
import hero from "@/images/hero.jpg";
import jake from "@/images/jake.jpg";
import { money } from "@/lib/format";

const experienceIcons = { diving: PiGoggles, guides: PiCompass, memorable: PiSunHorizon, comfort: PiBed };

export default function Home() {
  const [latest, ...olderPosts] = postsByDate;
  return (
    <>
      <section>
        <div className="relative flex min-h-[34rem] items-end overflow-hidden sm:min-h-[min(44rem,calc(100svh-10rem))]">
          <Image
            src={hero}
            alt=""
            fill
            preload
            fetchPriority="high"
            sizes="(min-width: 1024px) 100vw, (min-width: 640px) 150vw, 200vw"
            quality={60}
            className="object-cover object-[38%_50%] sm:object-center"
          />
          <div className="wrap relative pb-24 sm:pb-28">
            <h1 className="max-w-[13ch] text-[clamp(2.75rem,1.6rem+5vw,5.25rem)] leading-[0.95] tracking-tight">
              Explore the world with Travify
            </h1>
            <p className="mt-4 max-w-[26ch] text-xl font-semibold leading-snug">
              Nine places worth the journey, and the best months to see them.
            </p>
          </div>
        </div>
        <div className="wrap relative -mt-14 lg:-mt-10">
          <TripFinder />
        </div>
      </section>

      <section className="mt-20 sm:mt-28">
        <Carousel label="Recommended destinations" heading={<h2 className="text-heading">Recommended destinations</h2>}>
          {destinations.map((d) => (
            <li key={d.slug} className="w-[min(20rem,82vw)] shrink-0 snap-start">
              <DestinationCard destination={d} sizes="20rem" />
            </li>
          ))}
        </Carousel>
        <div className="wrap mt-8">
          <Link href="/destinations" className="btn btn-quiet">
            See all destinations
          </Link>
        </div>
      </section>

      <section className="wrap mt-20 sm:mt-28">
        <h2 className="text-heading">When each place is at its best</h2>
        <p className="mb-8 mt-3 max-w-[60ch] text-ink-soft">
          The filled months have the right weather, light or wildlife. Choose a place to see why.
        </p>
        <YearGrid />
      </section>

      <section className="mt-20 bg-foam py-20 sm:mt-28">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="text-heading">Elevate your adventures</h2>
            <p className="mt-4 max-w-md text-ink-soft">
              Four things we look after on every trip, so you can look at the view.
            </p>
            <Link href="/experiences" className="btn btn-quiet mt-6">
              See all experiences
            </Link>
          </div>
          <ul className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
            {experiences.map((item) => {
              const Icon = experienceIcons[item.id];
              return (
                <li key={item.id}>
                  <Icon aria-hidden="true" className="text-4xl text-lagoon" />
                  <h3 className="mt-3 text-2xl">
                    <Link href={`/experiences#${item.id}`} className="decoration-2 underline-offset-4 hover:underline">
                      {item.title}
                    </Link>
                  </h3>
                  <p className="mt-1 text-ink-soft">{item.short}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="grid lg:grid-cols-2">
        <div className="relative min-h-72 lg:min-h-full">
          <Image
            src={boats}
            alt="Two small wooden boats where clear water meets white sand"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            quality={60}
            className="object-cover object-bottom"
          />
        </div>
        <div className="px-5 py-16 sm:px-8 lg:max-w-[38rem] lg:py-24 lg:pl-14">
          <h2 className="text-heading">Where comfort meets convenience</h2>
          <p className="mt-3 text-ink-soft">Our top stay picks for you, each close to a place we love.</p>
          <ul className="mt-8 divide-y divide-line border-y border-line">
            {stays.map((stay) => (
              <li key={stay.slug} className="group relative flex items-center gap-4 py-4">
                <Image
                  src={stay.image}
                  alt=""
                  sizes="6rem"
                  quality={60}
                  className="size-20 shrink-0 rounded-lg object-cover sm:size-24"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="text-xl leading-tight">
                    <Link
                      href={`/stays/${stay.slug}`}
                      className="decoration-2 underline-offset-4 after:absolute after:inset-0 group-hover:underline"
                    >
                      {stay.name}
                    </Link>
                  </h3>
                  <p className="text-ink-soft">{stay.place}</p>
                </div>
                <p className="text-right leading-tight">
                  <span className="text-xl font-semibold">{money(stay.price)}</span>
                  <span className="block text-sm text-ink-soft">per night</span>
                </p>
              </li>
            ))}
          </ul>
          <Link href="/stays" className="btn btn-quiet mt-8">
            See all stays
          </Link>
        </div>
      </section>

      <section className="bg-sand py-20">
        <div className="wrap grid gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-20">
          <figure>
            <blockquote className="font-display text-[clamp(1.75rem,1.2rem+2.2vw,3rem)] font-semibold leading-[1.12] text-balance">
              “Traveling alone was something I used to fear, but it turned out to be the most empowering experience of
              my life.”
            </blockquote>
            <figcaption className="mt-7 flex items-center gap-4">
              <Image src={jake} alt="" sizes="56px" quality={60} className="size-14 rounded-full object-cover" />
              <span className="leading-tight">
                <span className="block font-semibold">Jake Danielson, guest</span>
                <span className="mt-1 flex items-center gap-1">
                  <PiStarFill aria-hidden="true" />
                  5.0<span className="sr-only"> out of 5</span>
                </span>
              </span>
            </figcaption>
          </figure>
          <div className="space-y-8 lg:border-l lg:border-ink/25 lg:pl-10">
            <figure>
              <blockquote className="text-lg">
                “It is only in adventure that some people succeed in knowing themselves, in finding themselves.”
              </blockquote>
              <figcaption className="mt-2 font-semibold">André Gide, writer</figcaption>
            </figure>
            <figure>
              <blockquote className="text-lg">
                “Travel makes one modest. You see what a tiny place you occupy in the world.”
              </blockquote>
              <figcaption className="mt-2 font-semibold">Gustave Flaubert, writer</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="wrap mt-20 sm:mt-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="max-w-[24ch] text-heading">Although a picture is worth a thousand words</h2>
          <Link href="/blog" className="btn btn-quiet">
            Read the blog
          </Link>
        </div>
        <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-14">
          <PostCard post={latest} large />
          <div className="space-y-8">
            {olderPosts.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        </div>
      </section>

      <Newsletter />
    </>
  );
}

import Image, { StaticImageData } from "next/image";
import { Container } from "@/components/Container";
import Link from "next/link";
import { Metadata } from "next";
import { clsx } from "clsx";

import Showcase from "@/components/Showcase";
import { RecentBlogPosts } from "@/components/RecentBlogPosts";

import domikImg from "@/public/images/domik-highlight.webp";
import wouterImg from "@/public/images/wouter-highlight.webp";
import speakingVideo from "@/public/showcase/speaking-use-state.mp4";
import resumeBuilderVideo from "@/public/showcase/resume-io-builder.mp4";

import MINI_MAP_ITEMS, { getImageUrl } from "@/content/mini-map";
import ExpandInline from "@/components/ExpandInline";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function Page() {
  return (
    <Container placement="inner" className="pt-2 md:pt-8">
      <section className="md:pb-32 pb-24">
        <h1 className="text-2xl sm:text-3xl md:text-4xl/12 font-ds-serif mb-4 md:mb-6 text-pretty tracking-tight">
          Hi, I&apos;m Alexey.
          <br />
          I&nbsp;design and code web things.
        </h1>

        <div className="text-ds-gray-800 text-base/relaxed md:text-ds-base/relaxed mb-14 md:mb-16">
          <div className="[&_p]:my-5">
            <p>
              I&apos;m a design-minded engineer and founder. I care about systems that scale, tools
              that stay simple, and UIs that feel good.
            </p>
            <p>
              Right now I&apos;m building{" "}
              <Link
                href="https://moi.computer/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="moi"
                className="inline-block align-baseline no-underline transition-colors hover:text-ds-accent"
              >
                <MoiLogo />
              </Link>
              , a collaborative computer for people and their AI agents. It&apos;s a malleable
              workspace for creating personal software.
            </p>
            <p>
              Before that, I co-founded{" "}
              <Showcase media={{ image: "/screenshot/fira", aspectRatio: 1400 / 860 }}>
                <Link href="https://firaresearch.com" className="solid-link">
                  Fira (YC W25)
                </Link>
              </Showcase>
              , an agentic AI analyst for financial research, and{" "}
              <Showcase media={{ video: resumeBuilderVideo, aspectRatio: 1200 / 768 }}>
                <Link className="solid-link" href="https://resume.io">
                  resume.io
                </Link>
              </Showcase>
              , which I led through scaling and acquisition.
              {/* TODO: add back interactive storytelling with new preview
              , and{" "}
              <Showcase media={{ video: domikLtdVideo, aspectRatio: 1460 / 1080 }}>
                <Link className="solid-link" href="https://domik.ltd/story">
                  interactive storytelling
                </Link>
              </Showcase>
              */}
            </p>
            <p>
              For over 15 years I&apos;ve been writing code professionally. I maintain{" "}
              <Showcase
                media={{ image: "/screenshot/github", aspectRatio: 1400 / 860 }}
                prefer="below"
              >
                <Link
                  className="solid-link"
                  href="https://github.com/molefrog"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  open-source
                </Link>
              </Showcase>
              , give{" "}
              <Showcase media={{ video: speakingVideo, aspectRatio: 2.2 }} prefer="below">
                <Link className="solid-link" href="/speaking">
                  conference talks
                </Link>
              </Showcase>
              , and have spent years leading engineering teams. Tools I use:{" "}
              <ExpandInline
                items={[
                  "React",
                  "Bun",
                  "Svelte",
                  "Figma",
                  "motion",
                  "Ruby on Rails",
                  "Node.js",
                  "Deno",
                  "TypeScript",
                  "Tailwind",
                  "TanStack Start",
                  "Remix",
                  "Next.js",
                  "Postgres",
                  "Redis",
                  "Cloudflare Workers",
                ]}
                withAnd
                expandBy={3}
                displayFirst={6}
              />
            </p>
            <p>
              Principles: I believe constraints unlock creativity. Interactivity and collaboration
              over static. Tools should be simple and minimal.
            </p>
          </div>
        </div>

        {/* Selected Projects */}
        <div className="mb-14 md:mb-18 grid grid-cols-1 sm:grid-cols-2 gap-10 sm:gap-4">
          <ProjectCard
            href="https://domik.ltd"
            image={domikImg}
            alt="Domik Limited. Interactive story."
            description="As a side-project, I've written, designed and programmed an illustrated web-story with puzzles, animations and mini-games."
          >
            <ProjectLink href="https://domik.ltd" primary>
              Read
            </ProjectLink>
            <ProjectLink href="https://youtu.be/rA4dgn4rt5E?si=1Gv_nncJrY6zcU9B">
              <PlayIcon />
              Behind the scenes
            </ProjectLink>
          </ProjectCard>

          <ProjectCard
            href="https://github.com/molefrog/wouter"
            image={wouterImg}
            alt="wouter, open-source React.js router"
            description="Minimalistic React and Preact router library with 5k+ stars on GitHub and an API similar to classic react-router."
          >
            <ProjectLink href="https://github.com/molefrog/wouter">GitHub</ProjectLink>
          </ProjectCard>
        </div>

        {/* Mini Map */}
        <div className="mb-14 md:mb-20">
          <h2 className="text-sm font-mono uppercase text-ds-gray-400 tracking-wide mb-3 font-medium text-pretty">
            Uncategorized bits, projects and experiments
          </h2>

          <div className="grid grid-cols-[repeat(auto-fill,minmax(80px,1fr))] gap-[7px]">
            {MINI_MAP_ITEMS.map((item, idx) => {
              const shouldPrefetch = !/molefrog\.com\/etc\//.test(item.url);

              return (
                <Showcase key={String(idx) + item.url} media={item}>
                  <Link
                    prefetch={shouldPrefetch}
                    className="block aspect-square min-w-20 min-h-20 max-w-24 max-h-24 bg-cover bg-center bg-no-repeat cursor-pointer bg-ds-gray-200 rounded-md relative overflow-hidden shadow-[inset_-1px_-1px_0_1px_rgba(0,0,0,0.07),inset_1px_1px_0px_1px_rgba(128,128,128,0.2),inset_2px_2px_0px_1px_rgba(255,255,255,0.2)] before:content-[''] before:block before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.3)_0%,transparent_35%,transparent_70%,rgba(0,0,0,0.05))] before:rounded-md before:transition-shadow before:shadow-[inset_0px_0px_0px_2px_transparent] hover:before:shadow-[inset_0px_0px_0px_2px_var(--color-ds-accent)]"
                    aria-label={`Read more on ${item.url}`}
                    style={{ backgroundImage: `url(${getImageUrl(item.thumb)})` }}
                    href={item.url}
                  />
                </Showcase>
              );
            })}
          </div>
        </div>

        {/* Blog */}
        <div>
          <RecentBlogPosts />
        </div>
      </section>
    </Container>
  );
}

/* ---------------------------------- Local Components ---------------------------------- */

interface ProjectCardProps {
  href: string;
  image: StaticImageData;
  alt: string;
  description: string;
  children: React.ReactNode;
}

const ProjectCard = ({ href, image, alt, description, children }: ProjectCardProps) => (
  <div>
    <a
      href={href}
      className="block relative aspect-video bg-ds-gray-100 border-2 border-ds-gray-200 rounded-md overflow-hidden cursor-pointer mb-4 transition-colors hover:border-ds-accent"
      data-cuelume-press
      data-cuelume-release
    >
      <Image
        src={image}
        fill
        placeholder="blur"
        priority
        className="object-cover object-bottom"
        alt={alt}
      />
    </a>
    <div className="text-base/relaxed">{description}</div>
    <div className="mt-5 flex flex-wrap gap-2">{children}</div>
  </div>
);

interface ProjectLinkProps {
  href: string;
  primary?: boolean;
  children: React.ReactNode;
}

const ProjectLink = ({ href, primary, children }: ProjectLinkProps) => (
  <a
    href={href}
    className={clsx(
      "inline-flex items-center gap-2 h-[38px] px-4 pb-px rounded-full font-medium no-underline cursor-pointer transition-shadow",
      primary
        ? "bg-ds-accent-500 text-white hover:shadow-[inset_0px_0px_0px_2px_var(--color-ds-accent-500),inset_0px_0px_0px_4px_white]"
        : "bg-ds-gray-100 text-ds-gray-600 shadow-[inset_0px_0px_0px_1px_var(--color-ds-gray-200)] hover:text-ds-accent hover:shadow-[inset_0px_0px_0px_2px_var(--color-ds-accent)] [&>svg]:text-ds-gray-800 [&>svg]:mt-px hover:[&>svg]:text-ds-accent",
    )}
    data-cuelume-press
    data-cuelume-release
  >
    {children}
  </a>
);

const MoiLogo = () => (
  <svg
    className="inline-block h-[0.75em] w-auto"
    viewBox="0 0 296 120"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path d="M118.828 38.8294C119.579 39.5796 120 40.597 120 41.6578V119.001C120 119.553 119.552 120.001 119 120.001H85.001C84.4487 120.001 84.001 119.553 84.001 119.001V81C84.001 80.4477 83.5533 80 83.001 80H77.001C76.4487 80 76.001 80.4477 76.001 81V119.001C76.001 119.553 75.5533 120.001 75.001 120.001H45.001C44.4487 120.001 44.001 119.553 44.001 119.001V81C44.001 80.4477 43.5533 80 43.001 80H37.001C36.4487 80 36.001 80.4477 36.001 81V119.001C36.001 119.553 35.5533 120.001 35.001 120.001H1C0.447715 120.001 0 119.553 0 119.001V1.00098C0 0.448691 0.447715 0.000976562 1 0.000976562H78.3431C79.404 0.000976562 80.4214 0.422404 81.1716 1.17255L118.828 38.8294Z" />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M246.828 38.8284C247.579 39.5785 248 40.596 248 41.6569V78.3432C248 79.404 247.579 80.4214 246.828 81.1716L209.172 118.829C208.421 119.58 207.404 120.001 206.343 120.001H169.657C168.596 120.001 167.579 119.58 166.828 118.829L129.172 81.1725C128.421 80.4224 128 79.405 128 78.3441V41.6578C128 40.5969 128.421 39.5795 129.172 38.8294L166.828 1.17161C167.579 0.421418 168.596 -2.59001e-05 169.657 1.19382e-09L206.343 0.000895663C207.404 0.000921562 208.421 0.422334 209.172 1.17243L246.828 38.8284ZM185.001 40C184.449 40 184.001 40.4477 184.001 41V79C184.001 79.5523 184.449 80 185.001 80H191.001C191.553 80 192.001 79.5523 192.001 79V41C192.001 40.4477 191.553 40 191.001 40H185.001Z"
    />
    <path d="M256 1C256 0.447716 256.448 0 257 0H295C295.552 0 296 0.447715 296 1V119C296 119.553 295.552 120 295 120H257C256.448 120 256 119.553 256 119V1Z" />
  </svg>
);

const PlayIcon = () => (
  <svg width="8" height="9" viewBox="0 0 8 9" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M7.32995 3.61615C8.0396 3.99172 8.0396 5.00828 7.32995 5.38385L1.46777 8.48634C0.801771 8.83881 -4.08964e-07 8.356 -3.76027e-07 7.60249L-1.04798e-07 1.39751C-7.18613e-08 0.643995 0.801772 0.161188 1.46777 0.513658L7.32995 3.61615Z"
      fill="currentColor"
    />
  </svg>
);

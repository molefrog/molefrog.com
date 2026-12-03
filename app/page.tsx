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
import { MoiLogo } from "@/components/MoiLogo";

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
                aria-label="moi computer"
                className="mr-[0.08em] no-underline"
              >
                <MoiLogo className="inline-block h-[0.84em] w-auto align-baseline" />
              </Link>
              . It&apos;s a collaborative computer for people and their AI agents: a malleable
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

const PlayIcon = () => (
  <svg width="8" height="9" viewBox="0 0 8 9" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M7.32995 3.61615C8.0396 3.99172 8.0396 5.00828 7.32995 5.38385L1.46777 8.48634C0.801771 8.83881 -4.08964e-07 8.356 -3.76027e-07 7.60249L-1.04798e-07 1.39751C-7.18613e-08 0.643995 0.801772 0.161188 1.46777 0.513658L7.32995 3.61615Z"
      fill="currentColor"
    />
  </svg>
);

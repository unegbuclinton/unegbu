export interface MomentEntry {
  id: string;
  frame: string;
  tag: "Team & Events" | "In the Build" | "Field Work" | "Off Keyboard";
  title: string;
  location: string;
  date: string;
  caption: string;
  /**
   * Drop real photos into `public/images/moments/` and set e.g.
   * `imageSrc: "/images/moments/team-event.jpg"`.
   * While `imageSrc` is undefined, an editorial contact-sheet frame is rendered.
   */
  imageSrc?: string;
  /**
   * Unlisted/public YouTube video. When set, the card shows the thumbnail (or
   * `imageSrc` as a custom cover) and the lightbox plays the video.
   */
  video?: {
    youtubeId: string;
    start?: number;
    orientation: "landscape" | "portrait";
  };
  aspect: "landscape" | "portrait";
}

export const moments: MomentEntry[] = [
  {
    id: "team-events",
    frame: "01",
    tag: "Team & Events",
    title: "Shipping with the team",
    location: "Lagos / Remote",
    date: "2026",
    caption:
      "Work events, product reviews, and moments with the engineers and operators behind the systems.",
    aspect: "landscape",
  },
  {
    id: "at-the-desk",
    frame: "02",
    tag: "In the Build",
    title: "Deep work in Lagos",
    location: "Lagos, Nigeria",
    date: "2026",
    caption:
      "Late night debugging, system diagrams, and turning messy edge cases into quiet production deploys.",
    aspect: "portrait",
  },
  {
    id: "fde-sessions",
    frame: "03",
    tag: "Field Work",
    title: "Discovery & whiteboarding",
    location: "Partner Sessions",
    date: "2026",
    caption:
      "Mapping live workflows with stakeholders before opening an editor, which is where the best architecture starts.",
    aspect: "landscape",
  },
  {
    id: "off-keyboard",
    frame: "04",
    tag: "Off Keyboard",
    title: "Chess & reset",
    location: "Lagos, Nigeria",
    date: "2026",
    caption:
      "When I'm not writing TypeScript or debugging webhooks, I'm usually studying an endgame over the board.",
    aspect: "portrait",
  },
];

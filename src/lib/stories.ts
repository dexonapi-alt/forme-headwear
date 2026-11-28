export type EditorialStory = {
  id: string;
  indexLabel: string;
  tag: string;
  caption: string;
  src: string;
  ariaLabel: string;
  fallbackDuration: string;
};

export const EDITORIAL_STORIES: EditorialStory[] = [
  {
    id: "story-01",
    indexLabel: "01",
    tag: "IN TRANSIT",
    caption: "Reverse-worn black cap on a sunlit commute.",
    src: "/videos/stories/story-video-01.mp4",
    ariaLabel: "Editorial story 01: reverse-worn black cap during sunlit drive",
    fallbackDuration: "0:12",
  },
  {
    id: "story-02",
    indexLabel: "02",
    tag: "OUTDOOR MOTION",
    caption: "Back-facing crown in open-air afternoon movement.",
    src: "/videos/stories/story-video-02.mp4",
    ariaLabel: "Editorial story 02: back-facing black cap worn outdoors in motion",
    fallbackDuration: "0:12",
  },
  {
    id: "story-03",
    indexLabel: "03",
    tag: "STUDIO FIT",
    caption: "Olive crown styled with relaxed tonal layers.",
    src: "/videos/stories/story-video-03.mp4",
    ariaLabel: "Editorial story 03: olive cap styled with white shirt and denim",
    fallbackDuration: "0:15",
  },
  {
    id: "story-04",
    indexLabel: "04",
    tag: "DAYLIGHT PAUSE",
    caption: "Stone curved-brim cap under shaded concrete.",
    src: "/videos/stories/story-video-04.mp4",
    ariaLabel: "Editorial story 04: stone cap worn seated outdoors under concrete shade",
    fallbackDuration: "0:11",
  },
];

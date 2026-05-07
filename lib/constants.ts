export type Event = {
    title: string,
    image: string,
    slug: string,
    location: string,
    date: string,
    time: string,
}

export const events: Event[] = [
  {
    title: "Google I/O 2026",
    image: "/images/event1.png",
    slug: "google-io-2026",
    location: "Mountain View, CA",
    date: "May 14-16, 2026",
    time: "9:00 AM"
  },
  {
    title: "Apple WWDC 2026",
    image: "/images/event2.png",
    slug: "wwdc-2026",
    location: "Online/Virtual",
    date: "June 9-13, 2026",
    time: "10:00 AM"
  },
  {
    title: "Microsoft Build 2026",
    image: "/images/event3.png",
    slug: "microsoft-build-2026",
    location: "Seattle, WA",
    date: "May 19-21, 2026",
    time: "8:00 AM"
  },
  {
    title: "React Conf 2026",
    image: "/images/event4.png",
    slug: "react-conf-2026",
    location: "Las Vegas, NV",
    date: "May 15-16, 2026",
    time: "9:00 AM"
  },
  {
    title: "Vue.js Amsterdam 2026",
    image: "/images/event5.png",
    slug: "vue-amsterdam-2026",
    location: "Amsterdam, Netherlands",
    date: "June 12-13, 2026",
    time: "9:00 AM"
  },
  {
    title: "PyCon US 2026",
    image: "/images/event6.png",
    slug: "pycon-us-2026",
    location: "Pittsburgh, PA",
    date: "May 15-23, 2026",
    time: "9:00 AM"
  }
];

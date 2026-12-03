/*
 * Browser preview of ../index.tsx for Live Server.
 *
 * The original component imports files that are not in this folder yet:
 *   ./Box, ./MapPointWave, ./ellipse-1..5.svg, ./videocamera-record.png
 * Those are replaced below with small local placeholders, so the layout and
 * interactions can be reviewed without a build step.
 */

const { useEffect, useRef, useState } = React;

const avatar = (background, person) =>
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60">
      <circle cx="30" cy="30" r="30" fill="${background}" />
      <circle cx="30" cy="23" r="10.5" fill="${person}" />
      <path d="M8.5 60c1.6-12.4 10.3-20 21.5-20s19.9 7.6 21.5 20" fill="${person}" />
    </svg>`
  );

const studentImages = [
  { src: avatar("#f8d8cc", "#b56b5c"), alt: "Student profile one" },
  { src: avatar("#f3ddd6", "#b98a7d"), alt: "Student profile two" },
  { src: avatar("#f6e3d2", "#c09468"), alt: "Student profile three" },
  { src: avatar("#f6d9e1", "#a97184"), alt: "Student profile four" },
  { src: avatar("#eedcd6", "#9c7268"), alt: "Student profile five" },
];

const calendarEvents = [
  {
    id: "sales-presentation",
    time: "11:30 AM - 12:30 PM",
    title: "Sales Presentation",
    description:
      "A sales presentation with a potential client. The meeting is set to take place in London, and the application has adjusted the time to the local time zone.",
    location: "London, UK",
    color: "#e08a7b",
  },
  {
    id: "business-development",
    time: "3:00 PM - 4:30 PM",
    title: "Business Development Discussion",
    description:
      "A discussion on business development strategies with the team. The app has seamlessly adjusted the time for Valentina, considering the time zone difference.",
    location: "New York, USA",
    color: "#cfa39b",
  },
  {
    id: "team-collaboration",
    time: "8:30 PM - 9:30 PM",
    title: "Team Collaboration",
    description:
      "Collaborative session with the international team in Tokyo. The application has factored in the time zone difference and suggested an optimal meeting time.",
    location: "Tokyo, Japan",
    color: "#d8a77c",
    useVideoIcon: true,
  },
];

/* Placeholder for ./Box */
const Box = ({ color, className = "" }) => (
  <span
    className={className}
    aria-hidden="true"
    style={{
      display: "inline-block",
      boxSizing: "border-box",
      border: `2px solid ${color}`,
      borderRadius: 4,
    }}
  />
);

/* Placeholder for ./MapPointWave */
const MapPointWave = ({ className = "" }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="#6d5a55"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 21s6.5-5.4 6.5-10.5a6.5 6.5 0 1 0-13 0C5.5 15.6 12 21 12 21Z" />
    <circle cx="12" cy="10.5" r="2.5" />
    <path d="M4.2 4.3c1.1-1.2 2.4-2.1 3.9-2.6M19.8 4.3c-1.1-1.2-2.4-2.1-3.9-2.6" opacity=".45" />
  </svg>
);

/* Placeholder for ./videocamera-record.png */
const VideoRecordIcon = () => (
  <svg
    className="relative w-[18px] h-[18px]"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#6d5a55"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    role="img"
    aria-label="Video meeting"
  >
    <rect x="2.5" y="6.5" width="12.5" height="11" rx="2.5" />
    <path d="m15 10.5 6-3.2v9.4l-6-3.2" />
    <circle cx="8.75" cy="12" r="2.1" fill="#e5484d" stroke="none" />
  </svg>
);

/* Chart.js vertical bar chart, based on the sample in
   https://www.chartjs.org/docs/latest/samples/bar/vertical.html */
const makeChartData = () => ({
  labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"],
  datasets: [
    {
      label: "Dataset 1",
      data: [12, 19, 3, 5, 2, 3, 9],
      borderColor: "rgb(224, 138, 123)",
      backgroundColor: "rgba(224, 138, 123, 0.6)",
      borderWidth: 1,
    },
    {
      label: "Dataset 2",
      data: [8, 11, 15, 6, 12, 9, 14],
      borderColor: "rgb(201, 163, 111)",
      backgroundColor: "rgba(201, 163, 111, 0.6)",
      borderWidth: 1,
    },
  ],
});

const ChartCard = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!window.Chart || !canvasRef.current) return;

    const chart = new window.Chart(canvasRef.current, {
      type: "bar",
      data: makeChartData(),
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 600 },
        plugins: {
          legend: { position: "top" },
          title: {
            display: true,
            text: "Chart.js Bar Chart",
          },
        },
        scales: {
          y: { beginAtZero: true },
        },
      },
    });

    return () => chart.destroy();
  }, []);

  return (
    <section
      className="absolute top-[140px] left-3.5 w-[368px] h-[321px] bg-[#f8d2c7] rounded-[19px] p-4"
      aria-label="Calmwave overview"
    >
      <div className="relative h-full w-full">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Bar chart comparing two datasets"
        />
      </div>
    </section>
  );
};

/* Week strip from the newer Figma export (the-pasted-layer). Layout follows that
   file: a 368x62 card at 15/474, MO–SU over 3–9, with Tuesday 4 selected.
   The export's lavender (#d0cbff) is recoloured to sit in the warm Calmwave
   palette built around #f5a89a. */
const weekDays = [
  { label: "MO", date: 3, name: "Monday" },
  { label: "TU", date: 4, name: "Tuesday" },
  { label: "WE", date: 5, name: "Wednesday" },
  { label: "TH", date: 6, name: "Thursday" },
  { label: "FR", date: 7, name: "Friday" },
  { label: "SA", date: 8, name: "Saturday" },
  { label: "SU", date: 9, name: "Sunday" },
];

const WeekStrip = () => (
  <section
    className="absolute top-[474px] left-[15px] w-[368px] h-[62px] rounded-[19px] bg-[#f8d2c7]"
    aria-label="Week overview"
  >
    <div className="flex h-full items-center justify-between pl-5 pr-3.5">
      {weekDays.map((day) => {
        const isSelected = day.date === 4;

        return (
          <button
            key={day.date}
            type="button"
            className="relative flex h-full flex-col items-center justify-center gap-[5px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b4a45]"
            aria-label={`${day.name}, ${day.date} January`}
            aria-current={isSelected ? "date" : undefined}
          >
            {isSelected && (
              <span
                className="absolute inset-y-0 left-1/2 w-[54px] -translate-x-1/2 rounded-[19px] bg-[#e08a7b]/25"
                aria-hidden="true"
              />
            )}
            <span className="relative text-[9px] font-semibold uppercase leading-none tracking-[0.04em] text-[#6b4a45]">
              {day.label}
            </span>
            <span
              className={`relative text-[12px] font-bold leading-none ${
                isSelected ? "text-[#b8564a]" : "text-[#6b4a45]"
              }`}
            >
              {day.date}
            </span>
          </button>
        );
      })}
    </div>
  </section>
);

const EventCard = ({ event }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <article
      className="relative w-[329px] h-[129px] bg-white rounded-xl overflow-hidden border border-solid shadow-small-drop"
      style={{ borderColor: event.color }}
      aria-labelledby={`${event.id}-title`}
    >
      <div
        className="absolute top-0 left-[-29px] w-[33px] h-[129px] rounded-lg"
        style={{ backgroundColor: event.color }}
        aria-hidden="true"
      />
      <div className="absolute w-0 h-[15.50%] top-[31.01%] left-[93.62%]">
        <button
          type="button"
          className="absolute -left-2.5 -top-1 flex h-8 w-8 flex-col items-center justify-center gap-1 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6d5a55]"
          aria-label={`Open actions for ${event.title}`}
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          <span className="h-1 w-1 rounded-full bg-[#e7cfc8]" />
          <span className="h-1 w-1 rounded-full bg-[#e7cfc8]" />
          <span className="h-1 w-1 rounded-full bg-[#e7cfc8]" />
        </button>
        {isMenuOpen && (
          <div className="absolute right-[-112px] top-[-8px] z-10 w-[104px] rounded-md bg-white p-2 text-xs text-[#6d5a55] shadow-small-drop">
            Event actions
          </div>
        )}
      </div>
      <div className="absolute top-3 left-[18px] w-[261px] h-[105px] flex">
        <div className="inline-flex w-[261px] h-[105px] relative flex-col items-start gap-1.5">
          <div className="inline-flex items-center gap-3 relative flex-[0_0_auto]">
            <Box className="!relative !w-4 !h-4" color={event.color} />
            <p className="relative w-[127px] h-[18px] mt-[-1.00px] text-system-grey text-xs tracking-[0] leading-[16.8px] whitespace-nowrap">
              <span className="text-[#9a8580e6] text-xs tracking-[0] leading-[16.8px]">
                {event.time}
              </span>
            </p>
          </div>
          <div className="inline-flex flex-col items-start gap-1 relative flex-[0_0_auto]">
            <h2
              id={`${event.id}-title`}
              className="relative w-fit mt-[-1.00px] font-s-button font-[number:var(--s-button-font-weight)] text-black text-[length:var(--s-button-font-size)] tracking-[var(--s-button-letter-spacing)] leading-[var(--s-button-line-height)] whitespace-nowrap [font-style:var(--s-button-font-style)]"
            >
              {event.title}
            </h2>
            <p className="relative w-[261px] h-[34px] text-sunrisetext-grey text-xs tracking-[0] leading-[16.8px] overflow-hidden text-ellipsis [display:-webkit-box] [-webkit-line-clamp:2] [-webkit-box-orient:vertical]">
              <span className="text-[#6d5a55] text-xs tracking-[0] leading-[16.8px]">
                {event.description}
              </span>
            </p>
          </div>
          <div className="inline-flex items-start gap-2.5 relative flex-[0_0_auto]">
            {event.useVideoIcon ? (
              <VideoRecordIcon />
            ) : (
              <MapPointWave className="!relative !w-[18px] !h-[18px]" />
            )}
            <p className="relative w-fit mt-[-1.00px] text-sunrisetext-grey text-xs tracking-[0] leading-[16.8px] whitespace-nowrap">
              <span className="text-[#6d5a55] text-xs tracking-[0] leading-[16.8px]">
                {event.location}
              </span>
            </p>
          </div>
        </div>
      </div>
    </article>
  );
};

const Iphone = () => {
  return (
    <div className="bg-white overflow-hidden w-full min-w-[402px] min-h-[874px] relative">
      <header>
        <h1 className="absolute top-[17px] left-[123px] text-black text-[27px] tracking-[0] leading-[normal] font-normal">
          Calmwave
        </h1>
        <div className="absolute top-11 left-3.5 w-[380px] h-[85px]">
          <p className="absolute top-0 left-0 w-[102px] [font-family:'Arimo_Hebrew_Subset-Regular',Helvetica] font-normal text-black text-base tracking-[0] leading-[normal] whitespace-nowrap">
            Students
          </p>
          <div className="absolute top-[27px] left-0 flex h-[58px] w-[378px] justify-between">
            {studentImages.map((student) => (
              <img
                key={student.alt}
                className="relative w-[60px] h-[58px] object-cover"
                alt={student.alt}
                src={student.src}
              />
            ))}
          </div>
        </div>
      </header>
      <main>
        <ChartCard />
        <WeekStrip />
        <section
          className="absolute top-[543px] left-[calc(50.00%_-_187px)] w-[372px] h-16 flex justify-center bg-[#6b4a45] rounded-[20px_20px_0px_0px]"
          aria-label="Selected date"
        >
          <div className="flex mt-[11px] w-[352.92px] h-[22px] ml-0 relative items-center justify-center gap-2">
            <div className="relative w-2 h-2 bg-[#e6b6a9] rounded" aria-hidden="true" />
            <p className="relative w-[336px] mt-[-1.00px] [font-family:'Lato-Medium',Helvetica] font-medium text-[#ececec] text-sm tracking-[0] leading-[22.4px]">
              Thursday, 05 Jan, 2024
            </p>
          </div>
        </section>
        <section
          className="flex flex-col w-[372px] h-[551px] items-center gap-10 px-2.5 py-5 absolute top-[586px] left-[calc(50.00%_-_187px)] bg-[#f7c8a3] rounded-[20px_20px_0px_0px]"
          aria-label="Daily schedule"
        >
          <div className="inline-flex flex-col items-start gap-4 px-3 py-0 relative flex-[0_0_auto] ml-[-0.50px] mr-[-0.50px]">
            {calendarEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

/* Bottom navigation, adapted from ./Bar/index_bar.tsx. The Bar folder's images
   (home.png, home.svg, icon.svg, vector-1.svg, vector.svg, image.svg) are not
   present, so the icons below are drawn inline. */
const NavIcon = ({ name, active = false, className = "" }) => {
  const stroke = active ? "#b8564a" : "#8a726b";
  const props = {
    className,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke,
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  switch (name) {
    case "calendar":
      return (
        <svg {...props}>
          <rect x="3" y="4.5" width="18" height="16" rx="3" />
          <path d="M3 9.5h18M8 2.5v4M16 2.5v4" />
          <path d="M7.5 13h2M11 13h2M14.5 13h2M7.5 16.5h2M11 16.5h2" />
        </svg>
      );
    case "menu":
      return (
        <svg {...props}>
          <path d="M4 7h16M4 12h16M4 17h10" />
        </svg>
      );
    case "favorites":
      return (
        <svg {...props}>
          <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
        </svg>
      );
    case "profile":
      return (
        <svg {...props}>
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 20c.6-4 3.2-6 7-6s6.4 2 7 6" />
        </svg>
      );
    case "home":
      return (
        <svg {...props} stroke="#fff" strokeWidth="1.9">
          <path d="m3.5 10.5 8.5-7 8.5 7" />
          <path d="M6 9v10.5h12V9" />
          <path d="M10 19.5v-5h4v5" />
        </svg>
      );
    default:
      return null;
  }
};

const NAV_ITEMS = [
  { id: "calendar", label: "Calendar", icon: "calendar" },
  { id: "menu", label: "Menu", icon: "menu" },
  { id: "home", label: "Home", icon: "home", raised: true },
  { id: "favorites", label: "Favorites", icon: "favorites" },
  { id: "profile", label: "Profile", icon: "profile" },
];

const BottomNav = () => {
  const [active, setActive] = useState("home");

  return (
    <nav
      className="absolute inset-x-0 bottom-0 z-20 h-[94px]"
      aria-label="Primary navigation"
    >
      <div className="absolute inset-x-0 top-3.5 h-20 rounded-t-[24px] bg-[#fbe9e3] shadow-[0_-8px_24px_rgba(184,86,74,0.10)]" />

      {NAV_ITEMS.map((item, index) => {
        const isActive = active === item.id;
        const left = `${10 + index * 20}%`;
        const labelColor = isActive ? "text-[#b8564a]" : "text-[#8a726b]";

        if (item.raised) {
          return (
            <button
              key={item.id}
              type="button"
              className="absolute top-0 flex w-[65px] -translate-x-1/2 flex-col items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b8564a]"
              style={{ left }}
              aria-label={item.label}
              aria-current={isActive ? "page" : undefined}
              onClick={() => setActive(item.id)}
            >
              <span className="flex h-[65px] w-[65px] items-center justify-center rounded-full bg-[#b8564a] shadow-[0_10px_24px_rgba(184,86,74,0.35)] transition-transform active:scale-95">
                <NavIcon name={item.icon} active className="h-[27px] w-[27px]" />
              </span>
              <span className={`mt-1 text-[10px] font-semibold leading-none ${labelColor}`}>
                {item.label}
              </span>
            </button>
          );
        }

        return (
          <button
            key={item.id}
            type="button"
            className="absolute top-[43px] flex w-16 -translate-x-1/2 flex-col items-center gap-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b8564a]"
            style={{ left }}
            aria-label={item.label}
            aria-current={isActive ? "page" : undefined}
            onClick={() => setActive(item.id)}
          >
            <NavIcon name={item.icon} active={isActive} className="h-6 w-6" />
            <span className={`text-[10px] font-medium leading-none ${labelColor}`}>
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};

const App = () => (
  <div className="phone-screen">
    <div className="phone-scroll">
      <Iphone />
    </div>
    <BottomNav />
  </div>
);

ReactDOM.createRoot(document.getElementById("preview-root")).render(<App />);

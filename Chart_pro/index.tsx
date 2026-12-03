import { useState } from "react";
import { Box } from "./Box";
import ellipse1 from "./ellipse-1.svg";
import ellipse2 from "./ellipse-2.svg";
import ellipse3 from "./ellipse-3.svg";
import ellipse4 from "./ellipse-4.svg";
import ellipse5 from "./ellipse-5.svg";
import { MapPointWave } from "./MapPointWave";
import videocameraRecord from "./videocamera-record.png";

type CalendarEvent = {
  id: string;
  time: string;
  title: string;
  description: string;
  location: string;
  color: string;
  useVideoIcon?: boolean;
};

const studentImages = [
  { src: ellipse1, alt: "Student profile one" },
  { src: ellipse2, alt: "Student profile two" },
  { src: ellipse3, alt: "Student profile three" },
  { src: ellipse4, alt: "Student profile four" },
  { src: ellipse5, alt: "Student profile five" },
];

const calendarEvents: CalendarEvent[] = [
  {
    id: "sales-presentation",
    time: "11:30 AM - 12:30 PM",
    title: "Sales Presentation",
    description:
      "A sales presentation with a potential client. The meeting is set to take place in London, and the application has adjusted the time to the local time zone.",
    location: "London, UK",
    color: "#26BFBF",
  },
  {
    id: "business-development",
    time: "3:00 PM - 4:30 PM",
    title: "Business Development Discussion",
    description:
      "A discussion on business development strategies with the team. The app has seamlessly adjusted the time for Valentina, considering the time zone difference.",
    location: "New York, USA",
    color: "#89AFFF",
  },
  {
    id: "team-collaboration",
    time: "8:30 PM - 9:30 PM",
    title: "Team Collaboration",
    description:
      "Collaborative session with the international team in Tokyo. The application has factored in the time zone difference and suggested an optimal meeting time.",
    location: "Tokyo, Japan",
    color: "#FFB017",
    useVideoIcon: true,
  },
];

const EventCard = ({ event }: { event: CalendarEvent }): JSX.Element => {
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
          className="absolute -left-2.5 -top-1 flex h-8 w-8 flex-col items-center justify-center gap-1 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#575a66]"
          aria-label={`Open actions for ${event.title}`}
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          <span className="h-1 w-1 rounded-full bg-[#d8def3]" />
          <span className="h-1 w-1 rounded-full bg-[#d8def3]" />
          <span className="h-1 w-1 rounded-full bg-[#d8def3]" />
        </button>
        {isMenuOpen && (
          <div className="absolute right-[-112px] top-[-8px] z-10 w-[104px] rounded-md bg-white p-2 text-xs text-[#575a66] shadow-small-drop">
            Event actions
          </div>
        )}
      </div>
      <div className="absolute top-3 left-[18px] w-[261px] h-[105px] flex">
        <div className="inline-flex w-[261px] h-[105px] relative flex-col items-start gap-1.5">
          <div className="inline-flex items-center gap-3 relative flex-[0_0_auto]">
            <Box className="!relative !w-4 !h-4" color={event.color} />
            <p className="relative w-[127px] h-[18px] mt-[-1.00px] text-system-grey text-xs tracking-[0] leading-[16.8px] whitespace-nowrap">
              <span className="text-[#9a9a9ae6] text-xs tracking-[0] leading-[16.8px]">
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
              <span className="text-[#575a66] text-xs tracking-[0] leading-[16.8px]">
                {event.description}
              </span>
            </p>
          </div>
          <div className="inline-flex items-start gap-2.5 relative flex-[0_0_auto]">
            {event.useVideoIcon ? (
              <img
                className="relative w-[18px] h-[18px]"
                alt="Video meeting"
                src={videocameraRecord}
              />
            ) : (
              <MapPointWave className="!relative !w-[18px] !h-[18px]" />
            )}
            <p className="relative w-fit mt-[-1.00px] text-sunrisetext-grey text-xs tracking-[0] leading-[16.8px] whitespace-nowrap">
              <span className="text-[#575a66] text-xs tracking-[0] leading-[16.8px]">
                {event.location}
              </span>
            </p>
          </div>
        </div>
      </div>
    </article>
  );
};

export const Iphone = (): JSX.Element => {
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
        <section
          className="absolute top-[140px] left-3.5 w-[368px] h-[284px] bg-[#cfcaff] rounded-[19px]"
          aria-label="Calmwave overview"
        />
        <section
          className="absolute top-[437px] left-[calc(50.00%_-_187px)] w-[372px] h-16 flex justify-center bg-[#343434]"
          aria-label="Selected date"
        >
          <div className="flex mt-[11px] w-[352.92px] h-[22px] ml-0 relative items-center justify-center gap-2">
            <div
              className="relative w-2 h-2 bg-[#a98b98] rounded"
              aria-hidden="true"
            />
            <p className="relative w-[336px] mt-[-1.00px] [font-family:'Lato-Medium',Helvetica] font-medium text-[#ececec] text-sm tracking-[0] leading-[22.4px]">
              Thursday, 05 Jan, 2024
            </p>
          </div>
        </section>
        <section
          className="flex flex-col w-[372px] h-[551px] items-center gap-10 px-2.5 py-5 absolute top-[480px] left-[calc(50.00%_-_187px)] bg-[#f5c46b] rounded-[20px_20px_0px_0px]"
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

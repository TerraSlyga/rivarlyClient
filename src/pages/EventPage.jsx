import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useEvent } from "../hooks/useEvent";
import { useFile } from "../hooks/useFile";
import { Trophy, User, Calendar, ShieldCheck } from "lucide-react";
import Loading from "./Loading";

const EventPage = () => {
  const { id } = useParams();
  const { getEventById, loading: eventLoading, error: eventError } = useEvent();
  const { getFileUrl } = useFile();

  const [event, setEvent] = useState(null);
  const [iconUrl, setIconUrl] = useState(null);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const data = await getEventById(id);
        setEvent(data);
        if (data.iconPath) {
          const url = await getFileUrl(data.iconPath);
          setIconUrl(url);
        }
      } catch (err) {
        console.error("Error loading event:", err);
      }
    };
    fetchEvent();
  }, [id, getEventById, getFileUrl]);

  if (eventLoading) return <Loading />;

  if (eventError || !event) {
    return (
      <div className="min-h-screen bg-[#f4f4f0] flex items-center justify-center p-4">
        <div className="bg-[#ff4040] border-4 border-black p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] font-black uppercase text-2xl">
          {eventError || "Tournament not found"}
        </div>
      </div>
    );
  }

  const sortedStates = [...(event.states || [])].sort(
    (a, b) => new Date(a.startTime) - new Date(b.startTime),
  );

  const now = new Date();

  return (
    <div className="min-h-screen bg-[#f4f4f0] p-4 md:p-10">
      <div className="max-w-6xl mx-auto">
        {/* TOP BAR / NAVIGATION BREADCRUMB STYLE */}
        <div className="mb-8 flex items-center gap-4">
          <div className="bg-black text-white px-4 py-2 font-black uppercase text-sm">
            Event Details
          </div>
          <div className="h-1 flex-grow bg-black"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* LEFT COLUMN: ASIDE INFO */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-white border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
              <div className="aspect-square bg-[#ff90e8] border-b-4 border-black flex items-center justify-center">
                {iconUrl ? (
                  <img
                    src={iconUrl}
                    alt="Event Icon"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Trophy size={100} strokeWidth={2.5} />
                )}
              </div>
              <div className="p-6 bg-[#23a094] text-white">
                <div className="flex items-center gap-3 mb-2">
                  <User
                    size={24}
                    className="bg-white text-black p-1 rounded-sm"
                  />
                  <span className="font-black uppercase text-lg">
                    Organizer
                  </span>
                </div>
                <p className="font-bold text-xl ml-9">
                  {event.organizer?.nickname || "Anonymous"}
                </p>
              </div>
            </div>

            <div className="bg-[#ffc900] border-4 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
              <h3 className="font-black uppercase text-xl mb-4 flex items-center gap-2">
                <ShieldCheck /> Tags
              </h3>
              <div className="flex flex-wrap gap-2">
                {event.tags?.map((tag) => (
                  <span
                    key={tag.id}
                    className="bg-white border-2 border-black px-2 py-1 font-bold text-xs uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                  >
                    {tag.title}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: MAIN CONTENT */}
          <div className="lg:col-span-8 flex flex-col gap-8">
            <h1 className="text-5xl md:text-8xl font-black uppercase leading-none break-words">
              {event.title}
            </h1>

            <div className="bg-white border-4 border-black p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
              <h2 className="text-3xl font-black uppercase mb-6 border-b-4 border-black inline-block">
                Description
              </h2>
              <p className="text-xl font-medium leading-relaxed text-gray-800">
                {event.description}
              </p>
            </div>

            {/* TIMELINE SECTION */}
            <div className="bg-white border-4 border-black p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
              <h2 className="text-3xl font-black uppercase mb-8 flex items-center gap-3">
                <Calendar size={32} /> Tournament Schedule
              </h2>

              <div className="space-y-0">
                {sortedStates.map((state, index) => {
                  const startTime = new Date(state.startTime);
                  const endTime = new Date(state.endTime);
                  const isActive = now >= startTime && now <= endTime;
                  const isPast = now > endTime;

                  return (
                    <div key={state.id} className="relative flex gap-6 group">
                      {/* Vertical line logic */}
                      {index !== sortedStates.length - 1 && (
                        <div className="absolute left-[15px] top-[30px] w-[4px] h-full bg-black"></div>
                      )}

                      <div
                        className={`
                        w-8 h-8 border-4 border-black flex-shrink-0 z-10 transition-colors
                        ${isActive ? "bg-[#ffc900] animate-pulse" : isPast ? "bg-black" : "bg-white"}
                      `}
                      ></div>

                      <div
                        className={`
                        flex-grow pb-10 
                        ${isActive ? "translate-x-2 transition-transform" : ""}
                      `}
                      >
                        <div className="flex flex-wrap items-center gap-3">
                          <h4
                            className={`text-2xl font-black uppercase ${isPast ? "text-gray-400 line-through" : "text-black"}`}
                          >
                            {state.title}
                          </h4>
                          {isActive && (
                            <span className="bg-black text-[#ffc900] px-2 py-1 text-xs font-black uppercase">
                              In Progress
                            </span>
                          )}
                        </div>
                        <div className="mt-2 font-bold text-gray-600 flex flex-col md:flex-row md:gap-6">
                          <span>Starts: {startTime.toLocaleString()}</span>
                          <span>Ends: {endTime.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button className="bg-black text-white border-4 border-black p-6 font-black text-4xl uppercase shadow-[10px_10px_0px_0px_rgba(255,144,232,1)] hover:translate-x-2 hover:translate-y-2 hover:shadow-none transition-all active:bg-[#ff90e8] active:text-black">
              Register Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventPage;

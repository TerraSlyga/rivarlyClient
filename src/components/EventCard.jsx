import { Clock } from "lucide-react";
import { Link } from "react-router-dom";
import { useFile } from "../hooks/useFile";
import { useEffect, useState } from "react";

const EventCard = ({ event }) => {
  const now = new Date();

  const [minioUrl, setMinioUrl] = useState(null);
  const { getFileUrl } = useFile();

  const isExternalLink = event.iconName?.startsWith("http");

  const displayUrl = isExternalLink ? event.iconName : minioUrl;

  useEffect(() => {
    if (event.iconName && !isExternalLink) {
      getFileUrl(event.iconName)
        .then((url) => setMinioUrl(url))
        .catch((err) => console.error("MinIO load error", err));
    }
  }, [event.iconName, isExternalLink, getFileUrl]);

  // 1. Сортуємо стани за часом старту (від найдавнішого до найпізнішого)
  const sortedStates = [...(event.states || [])].sort(
    (a, b) => new Date(a.startTime) - new Date(b.startTime),
  );

  // 2. Визначаємо поточний стан на основі відсортованого масиву
  const currentState =
    sortedStates.find((state) => {
      const start = new Date(state.startTime);
      const end = new Date(state.endTime);
      return now >= start && now <= end;
    }) || sortedStates[sortedStates.length - 1];

  const formatDate = (dateString) => {
    if (!dateString) return "TBD";
    return new Date(dateString).toLocaleString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="bg-white border-4 border-black p-5 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col gap-4">
      {/* Image */}
      <div className="h-40 bg-[#ff90e8] border-4 border-black flex items-center justify-center overflow-hidden">
        {displayUrl ? (
          <img
            src={displayUrl}
            alt={event.title}
            className="object-cover w-full h-full"
          />
        ) : (
          <span className="font-black text-4xl uppercase">Event</span>
        )}
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2">
        {event.tags?.map((tag) => (
          <span
            key={tag.id}
            className="bg-[#23a094] text-white text-xs font-bold px-2 py-1 border-2 border-black uppercase"
          >
            {tag.title}
          </span>
        ))}
      </div>

      {/* Interactive Status Section */}
      <div className="relative group">
        <div className="flex items-center justify-between bg-[#f4f4f0] border-2 border-black p-2 cursor-help shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] group-hover:bg-black group-hover:text-white transition-colors">
          <div className="flex items-center gap-2">
            <Clock size={16} />
            <span className="font-black text-xs uppercase">
              Status: {currentState?.title || "No Status"}
            </span>
          </div>
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse border border-black"></div>
        </div>

        {/* Hover Dropdown */}
        <div
          className="
    absolute 
    left-[-4px] 
    top-[calc(100%+8px)] 
    w-[calc(100%+8px)] 
    max-h-60 
    overflow-y-auto 
    bg-white 
    border-4 
    border-black 
    shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] 
    z-50 
    hidden 
    group-hover:block 
    p-4
    scrollbar-thin scrollbar-thumb-black scrollbar-track-transparent
  "
        >
          <h4 className="font-black uppercase text-sm mb-4 border-b-2 border-black pb-1 sticky top-0 bg-white">
            Timeline
          </h4>
          <div className="flex flex-col gap-4">
            {sortedStates.map((state) => {
              const start = new Date(state.startTime);
              const end = new Date(state.endTime);
              const isActive = now >= start && now <= end;

              return (
                <div
                  key={state.id}
                  className={`border-l-4 p-2 ${isActive ? "border-[#ffc900] bg-[#f4f4f0]" : "border-black"}`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span
                      className={`font-black text-[10px] uppercase ${isActive ? "text-black" : "text-gray-500"}`}
                    >
                      {state.title}
                    </span>
                    {isActive && (
                      <span className="text-[8px] bg-[#ffc900] px-1 border border-black font-bold uppercase">
                        Active
                      </span>
                    )}
                  </div>
                  <div className="flex flex-col text-[9px] font-bold text-gray-600">
                    <span>S: {formatDate(state.startTime)}</span>
                    <span>E: {formatDate(state.endTime)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <h3 className="text-2xl font-black uppercase leading-tight">
        {event.title}
      </h3>

      <div className="mt-auto pt-4 border-t-2 border-black flex items-center justify-between">
        <span className="font-black text-sm uppercase italic text-gray-600">
          Org: {event.organizer?.nickname}
        </span>
        <Link
          to={`/event/${event.id}`}
          className="bg-[#ffc900] border-2 border-black px-4 py-1 font-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all uppercase text-sm"
        >
          View
        </Link>
      </div>
    </div>
  );
};

export default EventCard;

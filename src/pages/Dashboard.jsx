import { useEffect, useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { useEvent } from "../hooks/useEvent";
import EventCard from "../components/EventCard";
import Loading from "./Loading";
import { Link } from "react-router-dom";
import { User, Users } from "lucide-react";

const Dashboard = () => {
  const { getEventsPage, loading, error } = useEvent();
  const [events, setEvents] = useState([]);
  const [page, setPage] = useState(0);

  const { user } = useAuthStore();

  const isOrganiser = user?.roles?.some(
    (role) => role.title === "ROLE_ORGANISER",
  );

  useEffect(() => {
    const loadEvents = async () => {
      try {
        const data = await getEventsPage(page);
        // Spring Data Page повертає контент у полі 'content'
        setEvents(data.content || []);
      } catch (err) {
        console.error("Failed to load events", err);
      }
    };
    loadEvents();
  }, [getEventsPage, page]);

  if (loading && events.length === 0) return <Loading />;

  return (
    <div className="min-h-screen bg-[#f4f4f0] p-6">
      <header className="max-w-7xl mx-auto mb-12 flex justify-between items-center">
        <h1 className="text-4xl md:text-6xl font-black uppercase bg-[#ffc900] border-4 border-black p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
          Dashboard
        </h1>
        <div className="flex items-center gap-4">
          {isOrganiser && (
            <Link
              to={`/create`}
              className="bg-[#23a094] text-white border-4 border-black p-4 font-black uppercase shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none transition-all"
            >
              Create Event
            </Link>
          )}
          <Link
            to="/teams"
            className="bg-[#00a1ff] text-white border-4 border-black p-4 font-black uppercase shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none transition-all flex items-center gap-2"
          >
            <Users size={24} strokeWidth={3} />
            <span className="hidden sm:inline">Teams</span>
          </Link>
          <Link
            to="/profile"
            className="bg-[#ff90e8] text-black border-4 border-black p-4 font-black uppercase shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none transition-all flex items-center gap-2"
          >
            <User size={24} strokeWidth={3} />
            <span className="hidden sm:inline">
              {user?.nickname || "Profile"}
            </span>
          </Link>
        </div>
      </header>

      {error && (
        <div className="max-w-7xl mx-auto mb-8 bg-[#ff4040] border-4 border-black p-4 font-bold uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          Error: {error}
        </div>
      )}

      <main className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {events.length > 0
          ? events.map((event) => <EventCard key={event.id} event={event} />)
          : !loading && (
              <p className="font-bold text-xl uppercase">No events found...</p>
            )}
      </main>

      {/* Проста пагінація */}
      <div className="max-w-7xl mx-auto mt-12 flex gap-4">
        <button
          onClick={() => setPage((p) => Math.max(0, p - 1))}
          disabled={page === 0}
          className="bg-white border-4 border-black px-6 py-2 font-black uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] disabled:opacity-50"
        >
          Prev
        </button>
        <button
          onClick={() => setPage((p) => p + 1)}
          className="bg-white border-4 border-black px-6 py-2 font-black uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Dashboard;

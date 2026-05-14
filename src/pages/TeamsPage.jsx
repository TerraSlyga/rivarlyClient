import { useEffect, useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { useTeam } from "../hooks/useTeam";
import { useFile } from "../hooks/useFile";
import {
  User,
  Users,
  Plus,
  LayoutGrid,
  Trophy,
  X,
  Shield,
  Info,
} from "lucide-react";
import { Link } from "react-router-dom";

const TeamsPage = () => {
  const { user } = useAuthStore();
  const { getTeamsByUserId, createTeam, loading, error } = useTeam();
  const { getFileUrl } = useFile();

  const [teams, setTeams] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTeamTitle, setNewTeamTitle] = useState("");
  const [teamIcons, setTeamIcons] = useState({});

  // Завантаження команд користувача
  const loadTeams = async () => {
    if (user?.id) {
      try {
        const data = await getTeamsByUserId(user.id, 0);
        const fetchedTeams = data.content || [];
        setTeams(fetchedTeams);

        // Завантажуємо URL іконок для кожної команди
        const iconUrls = {};
        for (const team of fetchedTeams) {
          if (team.profile?.iconName) {
            iconUrls[team.id] = await getFileUrl(team.profile.iconName);
          }
        }
        setTeamIcons(iconUrls);
      } catch (err) {
        console.error("Failed to load teams", err);
      }
    }
  };

  useEffect(() => {
    loadTeams();
  }, [user?.id]);

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    if (!newTeamTitle.trim()) return;

    try {
      await createTeam(newTeamTitle, user.id); //
      setNewTeamTitle("");
      setIsModalOpen(false);
      loadTeams(); // Перезавантажуємо список
    } catch (err) {
      console.error("Creation failed", err);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f4f0] p-6 md:p-12">
      <div className="max-w-7xl mx-auto">
        {/* HEADER */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
          <div className="space-y-2">
            <h1 className="text-5xl md:text-7xl font-black uppercase bg-[#23a094] text-white border-4 border-black p-4 inline-block shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
              My Teams
            </h1>
            <p className="font-bold uppercase text-gray-600 flex items-center gap-2 italic">
              <Users size={20} /> Manage your squads and competitive rosters
            </p>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-[#ffc900] border-4 border-black p-4 font-black uppercase text-xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center gap-2"
          >
            <Plus size={28} strokeWidth={3} /> Create Team
          </button>
        </header>

        {error && (
          <div className="bg-[#ff4040] border-4 border-black p-4 mb-8 font-black uppercase text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            Error: {error}
          </div>
        )}

        {/* TEAMS GRID */}
        {loading && teams.length === 0 ? (
          <div className="text-2xl font-black uppercase animate-pulse">
            Loading squads...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {teams.map((team) => (
              <Link
                to={`/teams/${team.id}`}
                key={team.id}
                className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:translate-x-2 hover:translate-y-2 hover:shadow-none transition-all group"
              >
                <div className="flex items-start justify-between mb-6">
                  <div className="w-20 h-20 bg-[#ff90e8] border-4 border-black flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
                    {teamIcons[team.id] ? (
                      <img
                        src={teamIcons[team.id]}
                        alt="Icon"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Shield size={40} />
                    )}
                  </div>
                  {team.captain?.id === user.id && (
                    <span className="bg-black text-white text-[10px] font-black uppercase px-2 py-1 shadow-[2px_2px_0px_0px_rgba(255,201,0,1)]">
                      Captain
                    </span>
                  )}
                </div>

                <h3 className="text-3xl font-black uppercase mb-2 group-hover:text-[#23a094] transition-colors line-clamp-1">
                  {team.title}
                </h3>

                <p className="font-bold text-gray-500 uppercase text-xs mb-4 flex items-center gap-1">
                  <LayoutGrid size={14} /> {team.members?.length || 0} Members
                </p>

                <div className="border-t-2 border-black pt-4 flex justify-between items-center">
                  <div className="flex -space-x-2">
                    {/* Міні-аватари учасників */}
                    {[...Array(Math.min(team.members?.length || 0, 3))].map(
                      (_, i) => (
                        <div
                          key={i}
                          className="w-8 h-8 rounded-full border-2 border-black bg-[#f4f4f0] flex items-center justify-center"
                        >
                          <User size={14} />
                        </div>
                      ),
                    )}
                  </div>
                  <Trophy size={20} className="opacity-20" />
                </div>
              </Link>
            ))}

            {teams.length === 0 && !loading && (
              <div className="col-span-full border-4 border-dashed border-black/20 p-20 text-center">
                <p className="text-2xl font-black uppercase text-gray-400">
                  No teams joined yet
                </p>
              </div>
            )}
          </div>
        )}

        {/* CREATE TEAM MODAL */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white border-8 border-black p-8 shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] max-w-md w-full relative">
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 hover:rotate-90 transition-transform"
              >
                <X size={32} strokeWidth={3} />
              </button>

              <h2 className="text-4xl font-black uppercase mb-6 flex items-center gap-2">
                <Plus size={32} strokeWidth={3} /> New Squad
              </h2>

              <form onSubmit={handleCreateTeam} className="space-y-6">
                <div>
                  <label className="font-black uppercase text-xs block mb-2">
                    Team Title
                  </label>
                  <input
                    autoFocus
                    required
                    placeholder="E.g. Cyber Dragons"
                    className="w-full border-4 border-black p-4 font-bold text-xl outline-none focus:bg-[#ff90e8] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-colors"
                    value={newTeamTitle}
                    onChange={(e) => setNewTeamTitle(e.target.value)}
                  />
                </div>

                <div className="bg-[#f4f4f0] border-2 border-black p-4 text-xs font-bold flex gap-3">
                  <Info size={24} className="shrink-0" />
                  <p className="uppercase">
                    You will be automatically assigned as the Captain of this
                    team.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#23a094] text-white border-4 border-black p-4 font-black uppercase text-2xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all disabled:opacity-50"
                >
                  {loading ? "Creating..." : "Confirm & Create"}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeamsPage;

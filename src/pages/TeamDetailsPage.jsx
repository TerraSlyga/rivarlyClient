import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTeam } from "../hooks/useTeam";
import { useFile } from "../hooks/useFile";
import { useAuthStore } from "../store/useAuthStore";
import {
  Shield,
  UserPlus,
  UserMinus,
  Crown,
  Settings,
  ArrowLeft,
  Info,
  Camera,
} from "lucide-react";

const TeamDetailsPage = () => {
  const { teamId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { getTeamById, removeMember, changeTeamIcon, loading, error } =
    useTeam();
  const { getFileUrl, uploadFile, loading: fileLoading } = useFile();

  const [team, setTeam] = useState(null);
  const [iconUrl, setIconUrl] = useState(null);

  const isCaptain = team?.captain?.id === user?.id;

  const loadTeamData = async () => {
    try {
      const data = await getTeamById(teamId);
      setTeam(data);
      if (data.profile?.iconName) {
        const url = await getFileUrl(data.profile.iconName);
        setIconUrl(url);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    // Створюємо прапорець, щоб уникнути оновлення стану, якщо компонент розмонтовано
    let isMounted = true;

    const fetchTeam = async () => {
      try {
        if (!teamId || teamId === "undefined") return;
        const data = await getTeamById(teamId); //

        if (isMounted) {
          setTeam(data);

          if (data.profile?.iconName) {
            const url = await getFileUrl(data.profile.iconName); //
            setIconUrl(url);
          }
        }
      } catch (err) {
        if (isMounted) {
          console.error("Failed to load team", err);
        }
      }
    };

    fetchTeam();

    // Cleanup функція
    return () => {
      isMounted = false;
    };
  }, [teamId, getTeamById, getFileUrl]);

  const handleIconChange = async (e) => {
    const file = e.target.files[0];
    if (file && isCaptain) {
      try {
        const fileName = await uploadFile(file);
        await changeTeamIcon(teamId, fileName); //
        loadTeamData();
      } catch (err) {
        console.error("Icon update failed", err);
      }
    }
  };

  const handleKickMember = async (userId) => {
    if (window.confirm("Are you sure you want to remove this member?")) {
      try {
        await removeMember(teamId, userId); //
        loadTeamData();
      } catch (err) {
        console.error("Failed to remove member", err);
      }
    }
  };

  if (!team && loading)
    return <div className="p-10 font-black uppercase">Loading Team...</div>;

  return (
    <div className="min-h-screen bg-[#f4f4f0] p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        {/* BACK BUTTON */}
        <button
          onClick={() => navigate("/teams")}
          className="mb-8 flex items-center gap-2 font-black uppercase hover:text-[#23a094] transition-colors"
        >
          <ArrowLeft /> Back to Teams
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* LEFT: TEAM PROFILE */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] text-center relative group">
              <div className="w-40 h-40 bg-[#ff90e8] border-4 border-black mx-auto mb-6 flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden">
                {iconUrl ? (
                  <img
                    src={iconUrl}
                    alt="Team"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Shield size={64} />
                )}
                {isCaptain && (
                  <label className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity text-white font-black uppercase text-[10px]">
                    <Camera size={24} />
                    Update Icon
                    <input
                      type="file"
                      className="hidden"
                      onChange={handleIconChange}
                      disabled={fileLoading}
                    />
                  </label>
                )}
              </div>
              <h1 className="text-4xl font-black uppercase break-words mb-2">
                {team?.title}
              </h1>
              <div className="inline-block bg-[#ffc900] border-2 border-black px-3 py-1 font-black uppercase text-xs">
                Squad ID: {team?.id.slice(0, 8)}
              </div>
            </div>

            <div className="bg-[#23a094] border-4 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] text-white">
              <h3 className="font-black uppercase text-xl mb-4 flex items-center gap-2">
                <Info /> Description
              </h3>
              <p className="font-bold text-sm leading-tight">
                {team?.profile?.description ||
                  "No description set for this team."}
              </p>
            </div>
          </div>

          {/* RIGHT: MEMBERS LIST */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white border-4 border-black p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-4xl font-black uppercase flex items-center gap-3">
                  <LayoutGrid size={32} /> Members
                </h2>
                {isCaptain && (
                  <button className="bg-black text-white px-4 py-2 font-black uppercase text-xs border-2 border-black hover:bg-[#ffc900] hover:text-black transition-colors">
                    + Invite Players
                  </button>
                )}
              </div>

              <div className="grid gap-4">
                {team?.members?.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between p-4 border-4 border-black bg-[#f4f4f0] hover:translate-x-1 hover:translate-y-1 transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white border-2 border-black flex items-center justify-center">
                        <User size={24} />
                      </div>
                      <div>
                        <p className="font-black uppercase text-xl leading-none">
                          {member.nickname}
                        </p>
                        {team.captain?.id === member.id && (
                          <span className="text-[10px] font-black uppercase text-[#23a094] flex items-center gap-1">
                            <Crown size={10} /> Captain
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {isCaptain && member.id !== user.id && (
                        <button
                          onClick={() => handleKickMember(member.id)}
                          className="p-2 bg-[#ff4040] text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-none transition-all"
                          title="Remove Member"
                        >
                          <UserMinus size={20} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* TEAM SETTINGS (ONLY FOR CAPTAIN) */}
            {isCaptain && (
              <div className="bg-[#ffc900] border-4 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                <h3 className="font-black uppercase text-xl mb-4 flex items-center gap-2">
                  <Settings /> Administration
                </h3>
                <div className="flex gap-4">
                  <button className="bg-black text-white px-6 py-2 font-black uppercase text-sm border-2 border-black hover:bg-white hover:text-black transition-colors">
                    Transfer Captaincy
                  </button>
                  <button className="bg-[#ff4040] text-white px-6 py-2 font-black uppercase text-sm border-2 border-black hover:bg-black transition-colors">
                    Disband Team
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

import { LayoutGrid, User } from "lucide-react";
export default TeamDetailsPage;

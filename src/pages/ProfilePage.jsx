import { useEffect, useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { useProfile } from "../hooks/useProfile";
import { useFile } from "../hooks/useFile";
import {
  User,
  Mail,
  Shield,
  Award,
  LogOut,
  Settings,
  Edit3,
  Save,
  X,
  Camera,
  Lock,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const ProfilePage = () => {
  const { user, profile, setProfile } = useAuthStore();
  const { logout } = useAuth();
  const { getProfile, updateProfile, changePassword, loading } = useProfile();
  const { uploadFile, getFileUrl, loading: fileLoading } = useFile();

  const [isEditing, setIsEditing] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(null);

  // Стан для форми пароля
  const [passwordData, setPasswordData] = useState({
    oldPassword: "",
    newPassword: "",
  });
  const [passwordStatus, setPasswordStatus] = useState("default"); // default, success, error

  const [editData, setEditData] = useState({
    firstName: "",
    secondName: "",
    email: "",
    iconName: "",
  });

  useEffect(() => {
    const loadProfileData = async () => {
      if (user?.id) {
        try {
          const data = await getProfile(user.id);
          setProfile(data);
          setEditData({
            firstName: data.firstName || "",
            secondName: data.secondName || "",
            email: data.email || "",
            iconName: data.iconName || "",
          });

          if (data.iconName) {
            const url = await getFileUrl(data.iconName);
            setAvatarUrl(url);
          }
        } catch (err) {
          console.error("Failed to load profile", err);
        }
      }
    };
    loadProfileData();
  }, [user?.id, getProfile, setProfile, getFileUrl]);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const fileName = await uploadFile(file);
        setEditData((prev) => ({ ...prev, iconName: fileName }));
        const url = await getFileUrl(fileName);
        setAvatarUrl(url);
      } catch (err) {
        console.error("File upload failed", err);
      }
    }
  };

  const handleSave = async () => {
    try {
      const updated = await updateProfile(user.id, editData);
      setProfile(updated);
      setIsEditing(false);
    } catch (err) {
      console.error("Update failed", err);
    }
  };

  const handlePasswordSubmit = async () => {
    if (!passwordData.oldPassword || !passwordData.newPassword) return;

    try {
      await changePassword(user.id, passwordData);
      setPasswordStatus("success");
      setPasswordData({ oldPassword: "", newPassword: "" });

      // Повертаємо початковий стан кнопки через 3 секунди
      setTimeout(() => setPasswordStatus("default"), 3000);
    } catch (err) {
      setPasswordStatus("error");
      setTimeout(() => setPasswordStatus("default"), 3000);
    }
  };

  const inputStyle =
    "w-full border-4 border-black p-2 font-bold text-black focus:bg-[#ff90e8] outline-none transition-colors mb-2";

  // Динамічний текст та колір кнопки пароля
  const getPasswordBtnContent = () => {
    if (loading) return "Processing...";
    if (passwordStatus === "success") return "Password Changed!";
    if (passwordStatus === "error") return "Error! Try again";
    return "Confirm Change";
  };

  const getPasswordBtnStyle = () => {
    if (passwordStatus === "success") return "bg-[#23a094] text-white";
    if (passwordStatus === "error") return "bg-[#ff4040] text-white";
    return "bg-[#ffc900] text-black";
  };

  return (
    <div className="min-h-screen bg-[#f4f4f0] p-6 md:p-12">
      <div className="max-w-4xl mx-auto">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-4">
          <h1 className="text-5xl md:text-7xl font-black uppercase bg-[#ff90e8] border-4 border-black p-4 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            Profile
          </h1>
          <div className="flex gap-4">
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="bg-[#ffc900] border-4 border-black p-4 font-black uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center gap-2"
            >
              {isEditing ? (
                <>
                  <X size={24} /> Cancel
                </>
              ) : (
                <>
                  <Edit3 size={24} /> Edit
                </>
              )}
            </button>
            <button
              onClick={logout}
              className="bg-[#ff4040] text-white border-4 border-black p-4 font-black uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center gap-2"
            >
              <LogOut size={24} /> Logout
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-6">
            <div className="bg-white border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-6 text-center">
              <div className="w-32 h-32 md:w-48 md:h-48 bg-[#ffc900] border-4 border-black mx-auto mb-6 flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] relative group overflow-hidden">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User size={80} strokeWidth={2.5} />
                )}
                {isEditing && (
                  <label className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity text-white gap-2 font-black uppercase text-xs">
                    <Camera size={32} />
                    Change Photo
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileChange}
                      disabled={fileLoading}
                    />
                  </label>
                )}
              </div>
              <h2 className="text-3xl font-black uppercase break-words">
                {user?.nickname || "User"}
              </h2>
            </div>

            {/* PERSONAL & PASSWORD SECTION */}
            <div className="space-y-6">
              <div className="bg-[#23a094] border-4 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] text-white">
                <h3 className="font-black uppercase text-xl mb-4 flex items-center gap-2 border-b-2 border-black/20 pb-2">
                  <Settings /> Personal
                </h3>

                <div className="space-y-4 font-bold">
                  {!isEditing ? (
                    <>
                      <div className="flex flex-col">
                        <span className="text-xs uppercase opacity-80">
                          Full Name
                        </span>
                        <span className="text-lg">
                          {profile?.firstName} {profile?.secondName}
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs uppercase opacity-80">
                          Email
                        </span>
                        <span className="text-lg flex items-center gap-2">
                          <Mail size={18} /> {profile?.email}
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="text-black">
                      <input
                        className={inputStyle}
                        placeholder="First Name"
                        value={editData.firstName}
                        onChange={(e) =>
                          setEditData({
                            ...editData,
                            firstName: e.target.value,
                          })
                        }
                      />
                      <input
                        className={inputStyle}
                        placeholder="Second Name"
                        value={editData.secondName}
                        onChange={(e) =>
                          setEditData({
                            ...editData,
                            secondName: e.target.value,
                          })
                        }
                      />
                      <input
                        className={inputStyle}
                        placeholder="Email"
                        value={editData.email}
                        onChange={(e) =>
                          setEditData({ ...editData, email: e.target.value })
                        }
                      />
                      <button
                        onClick={handleSave}
                        disabled={loading}
                        className="w-full bg-black text-white p-3 font-black uppercase border-2 border-white hover:bg-white hover:text-black transition-all flex items-center justify-center gap-2"
                      >
                        <Save size={20} />{" "}
                        {loading ? "Saving..." : "Save Changes"}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* PASSWORD FIELDS (ВІДОБРАЖАЮТЬСЯ ЗАВЖДИ, КОЛИ НЕМАЄ РЕДАГУВАННЯ ПРОФІЛЮ) */}
              {!isEditing && (
                <div className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                  <h3 className="font-black uppercase text-xl mb-4 flex items-center gap-2">
                    <Lock size={20} /> Security
                  </h3>
                  <div className="space-y-3">
                    <input
                      type="password"
                      placeholder="Old Password"
                      className={inputStyle}
                      value={passwordData.oldPassword}
                      onChange={(e) =>
                        setPasswordData({
                          ...passwordData,
                          oldPassword: e.target.value,
                        })
                      }
                    />
                    <input
                      type="password"
                      placeholder="New Password"
                      className={inputStyle}
                      value={passwordData.newPassword}
                      onChange={(e) =>
                        setPasswordData({
                          ...passwordData,
                          newPassword: e.target.value,
                        })
                      }
                    />
                    <button
                      onClick={handlePasswordSubmit}
                      disabled={loading || passwordStatus !== "default"}
                      className={`w-full border-4 border-black p-3 font-black uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all flex items-center justify-center gap-2 ${getPasswordBtnStyle()}`}
                    >
                      {getPasswordBtnContent()}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: ROLES */}
          <div className="md:col-span-7">
            <div className="bg-white border-4 border-black p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
              <h3 className="text-3xl font-black uppercase mb-6 flex items-center gap-3">
                <Shield size={32} /> Roles & Access
              </h3>
              <div className="space-y-6">
                {(user?.roles || user?.user?.role || []).map((role) => (
                  <div
                    key={role.id}
                    className="border-4 border-black p-4 bg-[#f4f4f0]"
                  >
                    <div className="flex items-center gap-2 mb-4">
                      <Award className="text-[#ffc900]" size={28} />
                      <span className="text-2xl font-black uppercase">
                        {role.title}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {role.privileges?.map((priv) => (
                        <span
                          key={priv}
                          className="bg-black text-white text-[10px] md:text-xs font-black px-2 py-1 uppercase tracking-tighter"
                        >
                          {priv.replace("_", " ")}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;

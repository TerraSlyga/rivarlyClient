import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useEvent } from "../hooks/useEvent";
import { useFile } from "../hooks/useFile";
import {
  Trash2,
  Clock,
  Tag as TagIcon,
  Image as ImageIcon,
} from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";

const CreateEvent = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const {
    getTags,
    getStates,
    addEvent,
    loading: isPublishing,
    error: serverError,
  } = useEvent();
  const { uploadFile } = useFile();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    iconName: "",
  });

  const [availableTags, setAvailableTags] = useState([]);
  const [selectedTags, setSelectedTags] = useState(new Set());
  const [newTagTitle, setNewTagTitle] = useState("");

  // Тут зберігатимуться рядки-назви етапів з Enum (напр. "REGISTRATION")
  const [allPossibleStates, setAllPossibleStates] = useState([]);
  const [eventStates, setEventStates] = useState([]);

  useEffect(() => {
    const initData = async () => {
      try {
        const [tags, states] = await Promise.all([getTags(), getStates()]);
        setAvailableTags(tags);
        setAllPossibleStates(states);
      } catch (err) {
        console.error("Failed to fetch initial data", err);
      }
    };
    initData();
  }, [getTags, getStates]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const fileName = await uploadFile(file);
        setFormData({ ...formData, iconName: fileName });
      } catch (err) {
        console.error("File upload failed", err);
      }
    }
  };

  const toggleTag = (tag) => {
    const next = new Set(selectedTags);
    if (next.has(tag)) next.delete(tag);
    else next.add(tag);
    setSelectedTags(next);
  };

  // Параметр stateName тепер просто рядок (Enum value)
  const addStateRow = (stateName) => {
    const lastState = eventStates[eventStates.length - 1];
    let startTime = "";

    if (lastState && lastState.endTime) {
      const lastEnd = new Date(lastState.endTime);
      startTime = new Date(lastEnd.getTime() + 60000)
        .toISOString()
        .slice(0, 16);
    }

    setEventStates([
      ...eventStates,
      {
        title: stateName, // Назва з Enum
        startTime,
        endTime: "",
      },
    ]);
  };

  const updateStateTime = (index, field, value) => {
    const updated = [...eventStates];
    updated[index][field] = value;

    if (field === "endTime" && updated[index + 1]) {
      const nextStart = new Date(new Date(value).getTime() + 60000)
        .toISOString()
        .slice(0, 16);
      updated[index + 1].startTime = nextStart;
    }
    setEventStates(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      organizer: user,
      title: formData.title,
      description: formData.description,
      iconName: formData.iconName,
      tags: Array.from(selectedTags),
      states: eventStates.map((s) => ({
        title: s.title,
        startTime: s.startTime,
        endTime: s.endTime,
      })),
    };

    try {
      await addEvent(payload);
      navigate("/dashboard");
    } catch (err) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f4f0] p-6 md:p-12">
      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-8">
        <h1 className="text-5xl font-black uppercase bg-[#ffc900] border-4 border-black p-4 inline-block shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          Create Tournament
        </h1>

        {/* Basic Info */}
        <div className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-4">
          <div className="flex flex-col gap-2">
            <label className="font-black uppercase text-sm">
              Tournament Title
            </label>
            <input
              name="title"
              onChange={handleInputChange}
              className="border-4 border-black p-3 font-bold focus:bg-[#ff90e8] outline-none"
              placeholder="E.g. Summer Cup 2026"
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="font-black uppercase text-sm">Icon</label>
            <div className="flex items-center gap-4">
              <label className="cursor-pointer bg-black text-white p-4 font-black uppercase flex items-center gap-2 hover:bg-[#23a094] transition-colors">
                <ImageIcon size={20} /> Select File
                <input
                  type="file"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </label>
              {formData.iconName && (
                <span className="font-bold text-sm border-b-2 border-black">
                  {formData.iconName}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="font-black uppercase text-sm">Description</label>
            <textarea
              name="description"
              onChange={handleInputChange}
              rows="4"
              className="border-4 border-black p-3 font-bold focus:bg-[#ff90e8] outline-none"
            />
          </div>
        </div>

        {/* Tags Section */}
        <div className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <h2 className="text-2xl font-black uppercase mb-4 flex items-center gap-2">
            <TagIcon size={24} /> Tags
          </h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {availableTags.map((tag) => (
              <button
                key={tag.id || tag.title}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`border-2 border-black px-3 py-1 font-bold uppercase transition-all ${
                  selectedTags.has(tag)
                    ? "bg-[#23a094] text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                    : "bg-white hover:bg-[#f4f4f0]"
                }`}
              >
                {tag.title}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={newTagTitle}
              onChange={(e) => setNewTagTitle(e.target.value)}
              className="border-2 border-black p-2 font-bold flex-grow outline-none focus:border-[#ff90e8]"
              placeholder="Add custom tag..."
            />
            <button
              type="button"
              onClick={() => {
                if (newTagTitle.trim()) {
                  const nt = { title: newTagTitle.trim() };
                  setAvailableTags([...availableTags, nt]);
                  toggleTag(nt);
                  setNewTagTitle("");
                }
              }}
              className="bg-black text-white px-6 font-black uppercase border-2 border-black hover:bg-[#ff90e8] hover:text-black transition-colors"
            >
              Add
            </button>
          </div>
        </div>

        {/* Tournament Flow (Enum-based) */}
        <div className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <h2 className="text-2xl font-black uppercase mb-4 flex items-center gap-2">
            <Clock size={24} /> Tournament Flow
          </h2>

          <div className="space-y-4 mb-8">
            {eventStates.map((state, index) => (
              <div
                key={index}
                className="flex flex-wrap items-end gap-4 p-4 border-4 border-black bg-[#f4f4f0] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
              >
                <div className="flex flex-col gap-1 min-w-[140px]">
                  <span className="font-black text-xs uppercase bg-black text-white px-2 py-0.5 self-start">
                    {state.title}
                  </span>
                  <input
                    type="datetime-local"
                    value={state.startTime}
                    onChange={(e) =>
                      updateStateTime(index, "startTime", e.target.value)
                    }
                    className="border-2 border-black p-1 font-bold text-sm outline-none focus:bg-[#ffc900]"
                    required
                  />
                </div>
                <div className="flex flex-col gap-1 min-w-[140px]">
                  <span className="font-black text-xs uppercase opacity-50">
                    End Time
                  </span>
                  <input
                    type="datetime-local"
                    value={state.endTime}
                    onChange={(e) =>
                      updateStateTime(index, "endTime", e.target.value)
                    }
                    className="border-2 border-black p-1 font-bold text-sm outline-none focus:bg-[#ffc900]"
                    required
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setEventStates(eventStates.filter((_, i) => i !== index))
                  }
                  className="bg-[#ff4040] text-white p-2 border-2 border-black hover:translate-x-0.5 hover:translate-y-0.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-none transition-all"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            {allPossibleStates.map((enumValue) => (
              <button
                key={enumValue}
                type="button"
                onClick={() => addStateRow(enumValue)}
                className="bg-[#ff90e8] border-2 border-black px-4 py-2 font-black uppercase text-xs shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all"
              >
                + {enumValue.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>

        {/* Error Handling */}
        {serverError && (
          <div className="bg-[#ff4040] border-4 border-black p-4 mb-6 font-black uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-white">
            Error: {serverError}
          </div>
        )}

        <button
          type="submit"
          disabled={isPublishing}
          className={`
            w-full border-4 border-black p-6 font-black text-3xl uppercase transition-all
            ${
              isPublishing
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-[#23a094] text-white shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] hover:translate-x-2 hover:translate-y-2 hover:shadow-none"
            }
          `}
        >
          {isPublishing ? "Publishing..." : "Publish Tournament"}
        </button>
      </form>
    </div>
  );
};

export default CreateEvent;

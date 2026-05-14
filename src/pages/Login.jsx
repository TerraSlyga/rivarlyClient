import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Eye, EyeOff } from "lucide-react";

const Login = () => {
  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { login, loading, error } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    await login(nickname, password);
  };

  return (
    <div className="min-h-screen bg-[#f4f4f0] flex flex-col items-center justify-center p-4">
      <div className="bg-white border-4 border-black p-8 w-full max-w-md shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
        <h2 className="text-4xl font-black uppercase mb-6 bg-[#ffc900] inline-block px-2 border-2 border-black">
          Log In
        </h2>

        {error && (
          <div className="bg-[#ff4040] border-2 border-black p-3 mb-6 font-bold text-black uppercase text-sm shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <label className="font-bold text-lg uppercase tracking-wider">
              Nickname
            </label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              required
              className="border-4 border-black p-3 font-bold text-lg focus:outline-none focus:bg-[#f4f4f0] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-colors"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="font-bold text-lg uppercase tracking-wider">
              Password
            </label>
            <div className="relative flex">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full border-4 border-black p-3 pr-16 font-bold text-lg focus:outline-none focus:bg-[#f4f4f0] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-0 top-0 h-full w-16 flex items-center justify-center border-l-4 border-black bg-[#23a094] text-white hover:bg-black transition-colors"
              >
                {showPassword ? <EyeOff size={24} /> : <Eye size={24} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-[#ff90e8] text-black border-4 border-black font-black text-xl uppercase py-4 mt-2 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[6px] hover:translate-y-[6px] hover:shadow-none transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-x-0 disabled:hover:translate-y-0 disabled:hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]"
          >
            {loading ? "Processing..." : "Submit"}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t-4 border-black text-center font-bold text-lg">
          No account?{" "}
          <Link
            to="/signup"
            className="text-[#23a094] hover:bg-black hover:text-white px-2 transition-colors"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;

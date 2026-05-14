import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Eye, EyeOff } from "lucide-react";

const SignUp = () => {
  const [formData, setFormData] = useState({
    nickname: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState("");
  const { register, loading, error: serverError } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setLocalError(""); // Скидаємо помилку при введенні
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setLocalError("Passwords do not match!");
      return;
    }

    // Відправляємо дані згідно з вашим UserExpandedInformation DTO
    await register({
      nickname: formData.nickname,
      email: formData.email,
      password: formData.password,
      // firstName, secondName та iconPath можна додати за бажанням пізніше
    });
  };

  const inputStyles =
    "w-full border-4 border-black p-3 font-bold text-lg focus:outline-none focus:bg-[#f4f4f0] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-colors";
  const labelStyles = "font-bold text-lg uppercase tracking-wider";

  return (
    <div className="min-h-screen bg-[#f4f4f0] flex flex-col items-center justify-center p-4">
      <div className="bg-white border-4 border-black p-8 w-full max-w-md shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
        <h2 className="text-4xl font-black uppercase mb-6 bg-[#23a094] text-white inline-block px-2 border-2 border-black">
          Sign Up
        </h2>

        {(localError || serverError) && (
          <div className="bg-[#ff4040] border-2 border-black p-3 mb-6 font-bold text-black uppercase text-sm shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            {localError || serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* NICKNAME */}
          <div className="flex flex-col gap-1">
            <label className={labelStyles}>Nickname</label>
            <input
              type="text"
              name="nickname"
              value={formData.nickname}
              onChange={handleChange}
              required
              className={inputStyles}
            />
          </div>

          {/* EMAIL */}
          <div className="flex flex-col gap-1">
            <label className={labelStyles}>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className={inputStyles}
            />
          </div>

          {/* PASSWORD */}
          <div className="flex flex-col gap-1">
            <label className={labelStyles}>Password</label>
            <div className="relative flex">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                className={inputStyles}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-0 top-0 h-full w-14 flex items-center justify-center border-l-4 border-black bg-[#ff90e8] text-black hover:bg-black hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* CONFIRM PASSWORD */}
          <div className="flex flex-col gap-1">
            <label className={labelStyles}>Confirm Password</label>
            <input
              type={showPassword ? "text" : "password"}
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              className={inputStyles}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-[#ffc900] text-black border-4 border-black font-black text-xl uppercase py-4 mt-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[6px] hover:translate-y-[6px] hover:shadow-none transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Processing..." : "Create Account"}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t-4 border-black text-center font-bold text-lg">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-[#ff90e8] hover:bg-black hover:text-white px-2 transition-colors"
          >
            Log In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SignUp;

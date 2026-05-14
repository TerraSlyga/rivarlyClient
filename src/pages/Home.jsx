import { Link } from "react-router-dom";

const Home = () => {
  return (
    <div className="min-h-screen bg-[#f4f4f0] flex flex-col items-center justify-center p-4">
      <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tight text-black mb-12 bg-[#ff90e8] border-4 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
        Ready to Rivarly
      </h1>

      <div className="flex flex-col sm:flex-row gap-6">
        <Link
          to="/login"
          className="bg-[#ffc900] px-8 py-4 border-4 border-black font-bold text-xl text-center uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none transition-all"
        >
          Log In
        </Link>
        <Link
          to="/signup"
          className="bg-[#23a094] text-white px-8 py-4 border-4 border-black font-bold text-xl text-center uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none transition-all"
        >
          Sign Up
        </Link>
      </div>
    </div>
  );
};

export default Home;

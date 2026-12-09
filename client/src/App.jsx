import { MessageCircle, ArrowRight } from "lucide-react";

const App = () => {
  return (
    <div className="min-h-screen flex items-center justify-center p-6">

      <div className="w-full max-w-md bg-campus-card border border-campus-border rounded-2xl p-8">

        <div className="w-14 h-14 bg-campus-primary rounded-xl flex items-center justify-center mb-6">
          <MessageCircle size={28} className="text-white" />
        </div>

        <h1 className="text-3xl font-bold mb-3">
          Campus<span className="text-campus-primary">Buzz</span>
        </h1>

        <p className="text-campus-muted leading-relaxed mb-6">
          Your campus. Your communities. Your conversations.
          Connect with students and explore what is happening
          around your college.
        </p>

        <button className="w-full bg-campus-primary hover:bg-campus-hover text-white font-medium rounded-xl py-3 flex items-center justify-center gap-2 transition-colors">
          Get Started
          <ArrowRight size={18} />
        </button>

        <p className="text-sm text-campus-muted text-center mt-5">
          Project setup successful
        </p>

      </div>
    </div>
  );
};

export default App;
import Link from "next/link";
import Button from "@/components/ui/Button";
import WorkflowAnimation from "@/components/home/WorkflowAnimation";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] text-center relative overflow-hidden">
      
      {/* BACKGROUND GRID (Light) */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none opacity-40"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_800px_at_100%_200px,#dbeafe,transparent)] pointer-events-none opacity-60"></div>

      {/* Hero Section */}
      <div className="z-10 max-w-4xl px-4 mt-20 mb-12">
          <div className="inline-block mb-4 px-4 py-1.5 rounded-full border border-blue-200 bg-blue-50 text-blue-600 text-sm font-bold tracking-wide shadow-sm">
             NEXT-GEN PROCUREMENT PROTOCOL
          </div>
          <h1 className="text-6xl font-extrabold text-[#0f172a] mb-6 tracking-tight leading-tight">
            The Future of <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Academic Logistics</span>
          </h1>
          <p className="text-xl text-[#64748b] mb-10 leading-relaxed max-w-2xl mx-auto font-medium">
            Experience a seamless, intelligent workflow that connects requests to fulfillment in milliseconds.
          </p>
          
          <div className="flex gap-4 justify-center">
            <Link href="/login">
              <Button className="px-8 py-4 text-lg bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20 border-none transition-all transform hover:-translate-y-1">
                Launch Platform
              </Button>
            </Link>
          </div>
      </div>

      {/* Interactive Workflow Visualization */}
      <section className="w-full max-w-7xl px-4 z-10 mb-20 relative">
         <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-purple-600 rounded-[2.5rem] opacity-20 blur-xl transition duration-1000 group-hover:opacity-100"></div>
         <WorkflowAnimation />
      </section>

      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-100/50 rounded-full blur-[100px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-100/50 rounded-full blur-[100px]" />
      </div>

    </main>
  );
}

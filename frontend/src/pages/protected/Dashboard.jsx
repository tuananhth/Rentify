import { ChevronRight } from "lucide-react";

const Dashboard = () => {
  return (
    <div className="mx-auto w-full max-w-[1200px]">
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-[22px] font-bold tracking-tight text-zinc-950">
          Tổng quan
        </h1>

        <nav className="flex items-center gap-1.5 text-[13px] text-zinc-400">
          <span>Rentify</span>
          <ChevronRight className="size-3.5 text-zinc-300" />
          <span className="font-medium text-zinc-800">Tổng quan</span>
        </nav>
      </div>
    </div>
  );
};

export default Dashboard;
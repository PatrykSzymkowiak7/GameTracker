import StatCard from "../components/StatCard";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getGames } from "../services/gameService";
import type { Game } from "../types/game";

function StatisticsPage(){
    const { token } = useAuth();
    const [games, setGames] = useState<Game[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-white">
                    Statistics
                </h1>
                <p className="mt-1 text-sm text-slate-400">
                    Overview of your gaming activity.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard title="Total Games" value="42" description="Games in your library"/>
                <StatCard title="Hours played" value="356" description="Total playtime" />
                <StatCard title="Completed" value="12" description="Games finished" />
                <StatCard title="Average rating" value="8.4" description="Average game rating" />
            </div>

            <section>
                <h2 className="mb-4 text-lg font-semibold text-white">
                    Games by status
                </h2>
                {/* statistics by status */}
            </section>
        </div>
    )
}

export default StatisticsPage;
import StatCard from "../components/StatCard";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getStatistics } from "../services/statisticsService";
import { type GameStatistics, GAME_STATUSES } from "../types/game";

function StatisticsPage(){
    const { token } = useAuth();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [statistics, setStatistics] = useState<GameStatistics | null>(null);

    useEffect(() => {
        async function fetchStatistics(){
            try{
                setError("");

                if(!token){
                    setError("User is not authenticated");
                    return;
                }

                setLoading(true);
                setStatistics(await getStatistics(token));
            }
            catch(error){
                if(error instanceof Error){
                    setError(error.message);
                }
                else{
                    setError("An unknown error ocurred");
                }
            }
            finally{
                setLoading(false);
            }
        }

        fetchStatistics();
    }, [token]);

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
                <StatCard title="Total Games" value={statistics?.totalGames ?? 0} description="Games in your library"/>
                <StatCard title="Hours played" value={statistics?.totalHoursPlayed ?? 0} description="Total playtime" />
                <StatCard title="Completed" value={statistics?.completedGames ?? 0} description="Games finished" />
                <StatCard title="Average rating" value={statistics?.averageRating ?? 0} description="Average game rating" />
            </div>

            <section>
                <h2 className="mb-4 text-lg font-semibold text-white">
                    Games by status
                </h2>
                <div className="space-y-5">
                    {GAME_STATUSES.map(status => {
                        const count = statistics?.gamesByStatus[status] ?? 0;

                        const percentage = statistics && statistics.totalGames > 0
                            ? (count / statistics.totalGames) * 100
                            : 0;

                        return (
                            <div key={status}>
                                <div className="mb-2 flex items-center justify-between">
                                    <span className="text-sm font-medium text-slate-300">
                                        {status}
                                    </span>

                                    <span className="text-sm text-slate-400">
                                        {count} games ({percentage.toFixed(1)}%)
                                    </span>
                                </div>

                                <div className="h-2 overflow-hidden rounded-full bg-slate-700">
                                    <div
                                        className="h-full rounded-full bg-indigo-500 transition-all"
                                        style={{width: `${percentage}%`}}
                                    />
                                </div>
                            </div>
                        )
                    })}
                </div>
            </section>

            {error && (
                <p className="text-red-500">
                    Error: {error}
                </p>
            )}

            {loading && (
                <p className="text-slate-400">
                    Loading statistics...
                </p>
            )}

        </div>
    )
}

export default StatisticsPage;
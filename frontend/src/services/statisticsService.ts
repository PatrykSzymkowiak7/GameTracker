import { type GameStatistics } from "../types/game";
import { apiRequest } from "../api/apiClient";

export function getStatistics(token: string) : Promise<GameStatistics>{
    return apiRequest<GameStatistics>("/api/v1/Games/statistics", token);
}
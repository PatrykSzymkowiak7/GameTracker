import GameCard from "../components/GameCard";
import { type Game, type GamePlatform, type Developer, 
    type Genre, type GameStatus, GAME_STATUSES, type CreateGameRequest, 
    type UpdateGameRequest} from "../types/game";
import { useState, useEffect, useRef } from "react";
import { getGames, deleteGame, getDevelopers, getGenres, getPlatforms, createGame, updateGame } from "../services/gameService";
import { useAuth } from "../context/AuthContext"; 
import { UnauthorizedError } from "../errors/UnauthorizedError";
import { Search, X } from "lucide-react";

function GamesPage() {
    const [games, setGames] = useState<Game[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const pageSize = 9;

    const [newTitle, setNewTitle] = useState("");
    const [newHours, setNewHours] = useState(0);
    const [selectedGenreIds, setSelectedGenreIds] = useState<number[]>([]);
    const [selectedPlatformIds, setSelectedPlatformIds] = useState<number[]>([]);
    const [selectedGameStatus, setSelectedGameStatus] = useState<GameStatus>("Backlog");
    const [rating, setRating] = useState<number | null>(null);
    const [developerId, setDeveloperId] = useState<string>("");
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { token, logout } = useAuth();
    const [editingGame, setEditingGame] = useState<Game | null>(null);
    const [developers, setDevelopers] = useState<Developer[]>([]);
    const [genres, setGenres] = useState<Genre[]>([]);
    const [platforms, setPlatforms] = useState<GamePlatform[]>([]);
    const [isAddFormVisible, setIsAddFormVisible] = useState(false);
    const [validationErrors, setValidationErrors] = useState<{
        title?: string;
        developerId?: string;
        genreIds?: string;
        platformIds?: string;
        hours?: string;
        rating?: string;
    }>({});
    const totalHours = games.reduce(
        (sum, game) => sum + game.hoursPlayed,
        0
    );
    const [searchTerm, setSearchTerm] = useState("");
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
    const [selectedStatus, setSelectedStatus] = useState<GameStatus | "">("");
    const [selectedGenreId, setSelectedGenreId] = useState<number | "">("");
    const [selectedPlatformId, setSelectedPlatformId] = useState<number | "">("");

    const addGameRef = useRef<HTMLDivElement>(null);

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteError, setDeleteError] = useState("");
    const [deletingGameId, setDeletingGameId] = useState<number | null>(null);
    const [isDeletingGame, setIsDeletingGame] = useState(false);

    function clearValidationError(field: keyof typeof validationErrors){
        setValidationErrors(currentErrors => ({
            ...currentErrors,
            [field]: undefined
        }))
    }

    function handlePlatformChange(platformId: number){
        setSelectedPlatformIds(currentIds => {
            if(currentIds.includes(platformId)){
                return currentIds.filter(id => id !== platformId);
            }

            return [...currentIds, platformId];
        })
    }

    function handleGenreChange(genreId: number){
        setSelectedGenreIds(currentIds => {
            if(currentIds.includes(genreId)){
                return currentIds.filter(id => id !== genreId)
            }

            return[...currentIds, genreId];
        });
    }; 

    async function invokeUpdate(game: Game){
        const valid = validateForm(token,
            newTitle,
            selectedPlatformIds,
            selectedGenreIds,
            developerId,
            rating,
            newHours
        )

        if(!valid){
            return;
        }

        const request: UpdateGameRequest = {
            title: newTitle,
            developerId: Number(developerId),
            genreIds: selectedGenreIds,
            platformIds: selectedPlatformIds,
            status: selectedGameStatus,
            rating: rating,
            hoursPlayed: newHours
        }

        try{
            setIsLoading(true);

            const response = await updateGame(token!, game.id, request);

            setGames(prev => prev.map(g => g.id === response.id ? response : g))
            setEditingGame(null);
            setNewTitle("");
            setNewHours(0);
            setDeveloperId("");
            setSelectedGenreIds([]);
            setSelectedPlatformIds([]);
            setRating(null);
            setIsAddFormVisible(false);
        }
        catch(error){
            if(error instanceof Error){
                if(error instanceof UnauthorizedError){
                    logout();
                    return;
                }

                setError(error.message);
            }
        }
        finally{
            setIsLoading(false);
        }
    }

    function validateForm(
        token: string | null,
        title: string, 
        platformIds: number[], 
        genreIds: number[], 
        developerId: string,
        rating: number | null,
        hours: number) : boolean{
        const errors: typeof validationErrors = {};

        if(!token){
            setError("Token is empty");
            setValidationErrors({});
            return false;
        }
        
        if(!title.trim()){
            errors.title = "Title is required";
        }

        if(platformIds.length === 0){
            errors.platformIds = "Select at least one platform";
        }

        if(genreIds.length === 0){
            errors.genreIds = "Select at least one genre";
        }

        if(developerId === ""){
            errors.developerId = "Select a developer";
        }

        if(rating !== null && (!Number.isFinite(rating) || rating < 0 || rating > 10)){
            errors.rating = "Rating must be between 0 and 10";
        }

        if(!Number.isFinite(hours) || hours < 0){
            errors.hours = "Hours played must be a non-negative number";
        }

        setValidationErrors(errors);

        return Object.keys(errors).length === 0;
    }
    
    function handleEdit(game: Game){
        setEditingGame(game);

        setNewTitle(game.title);
        setNewHours(game.hoursPlayed);
        setDeveloperId(String(game.developer?.id ?? ""));
        setSelectedGenreIds(game.genres.map(g => g.id));
        setSelectedPlatformIds(game.platforms.map(g => g.id));
        setSelectedGameStatus(game.status);
        setRating(game.rating);

        setIsAddFormVisible(false);
        setError(null);

        addGameRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    async function handleAddGame() {
        const valid = validateForm(token,
            newTitle, 
            selectedPlatformIds, 
            selectedGenreIds, 
            developerId,
            rating,
            newHours);

        if(!valid){
            return;
        }

        const request: CreateGameRequest = {
            title: newTitle,
            developerId: Number(developerId),
            genreIds: selectedGenreIds,
            platformIds: selectedPlatformIds,
            status: selectedGameStatus,
            rating: rating,
            hoursPlayed: newHours
        }

        const isPageFull = games.length >= pageSize;
        
        try{
            setIsLoading(true);

            const response = await createGame(token!, request);

            setGames(currentGames => [...currentGames, response]);

            if(isPageFull){
                setCurrentPage(prev => prev+1);
            }

            setNewTitle("");
            setNewHours(0);
            setDeveloperId("");
            setSelectedGenreIds([]);
            setSelectedPlatformIds([]);
            setSelectedGameStatus("Backlog");
            setRating(null);
            setIsAddFormVisible(false);
        }
        catch(error){
            if(error instanceof Error){
                if(error instanceof UnauthorizedError){
                    logout();
                    return;
                }

                setError(error.message);
            }

        }
        finally{
            setIsLoading(false);
        }
    }

    async function handleDelete(){
        setDeleteError("");
        setError("");

        if(!token){
            setError("Token is null");
            return;
        }

        if(deletingGameId === null || deletingGameId <= 0){
            setError("Id is not valid")
            return;
        }

        try{
            setIsDeletingGame(true);
            await deleteGame(token, deletingGameId);
            
            const result = await getGames(token, currentPage, pageSize, debouncedSearchTerm);

            if(result.items.length === 0 && currentPage > 1){
                setCurrentPage(current => current - 1);
                return;
            }

            setGames(result.items);
            setTotalPages(result.totalPages);
            setDeletingGameId(null);
            setShowDeleteModal(false);
        }
        catch(error){
            if(error instanceof Error){
                if(error instanceof UnauthorizedError){
                    logout();
                    return;
                }

                setError(error.message);
            }
        }
        finally{
            setIsDeletingGame(false);
        }
    }

    function handleDeleteModal(id: number)
    {
        setDeletingGameId(id);
        setShowDeleteModal(true);
    }

    useEffect(() => {
        async function loadGames() {
            try {
                setIsLoading(true);
                setError(null);

                if(!token){
                    return;
                }
                
                const [data, developers, genres, platforms] = await Promise.all([
                    getGames(token, currentPage, pageSize, debouncedSearchTerm, selectedStatus || undefined, 
                        selectedGenreId || undefined, selectedPlatformId || undefined),
                    getDevelopers(token),
                    getGenres(token),
                    getPlatforms(token)
                ]);

                setTotalPages(data.totalPages);
                setDevelopers(developers);
                setPlatforms(platforms);
                setGenres(genres);
                setGames(data.items);
            }
            catch (error) {
                if (error instanceof Error) {
                    if(error instanceof UnauthorizedError){
                        logout();
                        return;
                    }
                    
                    setError(error.message);
                    console.error("Error loading games:", error.message);
                }
            }
            finally {
                setIsLoading(false);
            }
        }

        loadGames();
    }, [token, logout, currentPage, pageSize, debouncedSearchTerm, selectedStatus, selectedGenreId, selectedPlatformId]);

    useEffect(() => {
        setCurrentPage(1);
    }, [selectedStatus, selectedGenreId, selectedPlatformId]);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm.trim());
            setCurrentPage(1);
        }, 1000);

        return () => clearTimeout(timeoutId);

    }, [searchTerm]);

    return (
        <div>
            <div>
                <h1 className="mb-1 text-3xl font-bold">
                    My games
                </h1>
                <p className="mb-8 text-slate-400">
                    Manage your game collection.
                </p>
            </div>

            <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-xl bg-slate-800 p-5">
                    <p className="text-sm text-gray-400">All games</p>
                    <p className="mt-2 text-3xl font-bold">{games.length}</p>
                </div>

                <div className="rounded-xl bg-slate-800 p-5">
                    <p className="text-sm text-gray-400">Total hours played</p>
                    <p className="mt-2 text-3xl font-bold">{totalHours}</p>
                </div>

                <div className="rounded-xl bg-slate-800 p-5">
                    <p className="text-sm text-gray-400">Completed games</p>
                    <p className="mt-2 text-3xl font-bold">
                        {games.filter(game => game.status === "Completed").length}
                    </p>
                </div>
            </div>
        
            {(isAddFormVisible || editingGame !== null) && (
            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    editingGame ? invokeUpdate(editingGame) : handleAddGame();
                }}
                className="mb-8 rounded-xl border border-slate-700 bg-slate-800 p-6"
            >
                <div className="mb-8">
                    <h2 
                        className="mb-4 text-lg font-semibold text-white" 
                        ref={addGameRef}
                    >
                        Game information
                    </h2>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="flex flex-col gap-2">
                            <label htmlFor="title" className="text-sm text-gray-400">
                                Title
                            </label>
                            <input
                                id="title"
                                value={newTitle}
                                onChange={(event) => {
                                    setNewTitle(event.target.value);
                                    clearValidationError("title");
                                }}
                                placeholder="Game title"
                                className="w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-white focus:border-blue-500 focus:outline-none"
                            />
                            {validationErrors.title && (
                                <p className="text-sm text-red-500">
                                    {validationErrors.title}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col gap-2">
                            <label htmlFor="developer" className="text-sm text-gray-400">
                                Developer
                            </label>
                            <select
                                id="developer"
                                value={developerId}
                                onChange={(event) => {
                                    setDeveloperId(event.target.value);
                                    clearValidationError("developerId");
                                }}
                                className="w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-white focus:border-blue-500 focus:outline-none"
                            >
                                <option value="">Select developer</option>
                                {developers.map(developer => (
                                    <option key={developer.id} value={developer.id}>
                                        {developer.name}
                                    </option>
                                ))}
                            </select>
                            {validationErrors.developerId && (
                                <p className="text-sm text-red-500">
                                    {validationErrors.developerId}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col gap-2">
                            <label htmlFor="gameStatus" className="text-sm text-gray-400">
                                Game status
                            </label>
                            <select
                                id="gameStatus"
                                value={selectedGameStatus}
                                onChange={(event) => setSelectedGameStatus(event.target.value as GameStatus)}
                                className="w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-white focus:border-blue-500 focus:outline-none"
                            >
                                {GAME_STATUSES.map(status => (
                                    <option key={status} value={status}>
                                        {status}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                <div className="mb-8">
                    <h2 className="mb-4 text-lg font-semibold text-white">
                        Categories
                    </h2>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <div>
                            <p className="mb-3 text-sm text-gray-400">Genres</p>
                            <div className="flex flex-wrap gap-3">
                                {genres.map(genre => (
                                    <label
                                        key={genre.id}
                                        className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-gray-300 hover:border-slate-500"
                                    >
                                        <input
                                            type="checkbox"
                                            value={genre.id}
                                            checked={selectedGenreIds.includes(genre.id)}
                                            onChange={() => {
                                                handleGenreChange(genre.id);
                                                clearValidationError("genreIds")
                                            }}
                                            className="accent-blue-500"
                                        />
                                        {genre.name}
                                    </label>
                                ))}
                            </div>
                            {validationErrors.genreIds && (
                                <p className="text-sm text-red-500">
                                    {validationErrors.genreIds}
                                </p>
                            )}
                        </div>

                        <div>
                            <p className="mb-3 text-sm text-gray-400">Platforms</p>
                            <div className="flex flex-wrap gap-3">
                                {platforms.map(platform => (
                                    <label
                                        key={platform.id}
                                        className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-gray-300 hover:border-slate-500"
                                    >
                                        <input
                                            type="checkbox"
                                            value={platform.id}
                                            checked={selectedPlatformIds.includes(platform.id)}
                                            onChange={() => {
                                                handlePlatformChange(platform.id);
                                                clearValidationError("platformIds");
                                            }}
                                            className="accent-blue-500"
                                        />
                                        {platform.name}
                                    </label>
                                ))}
                            </div>
                            {validationErrors.platformIds && (
                                <p className="text-sm text-red-500">
                                    {validationErrors.platformIds}
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                <div>
                    <h2 className="mb-4 text-lg font-semibold text-white">
                        Playtime & rating
                    </h2>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="flex flex-col gap-2">
                            <label htmlFor="hoursPlayed" className="text-sm text-gray-400">
                                Hours played
                            </label>
                            <input
                                id="hoursPlayed"
                                type="number"
                                min="0"
                                value={newHours}
                                onChange={(event) => {
                                    setNewHours(event.target.valueAsNumber);
                                    clearValidationError("hours");
                                }}
                                className="w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-white focus:border-blue-500 focus:outline-none"
                            />
                            {validationErrors.hours && (
                                <p className="text-sm text-red-500">
                                    {validationErrors.hours}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col gap-2">
                            <label htmlFor="rating" className="text-sm text-gray-400">
                                Rating (0-10)
                            </label>
                            <input
                                id="rating"
                                type="number"
                                min="0"
                                max="10"
                                step="0.5"
                                value={rating ?? ""}
                                onChange={(event) => {
                                    const value = event.target.valueAsNumber;
                                    setRating(Number.isNaN(value) ? null : value);
                                    clearValidationError("rating");
                                }}
                                className="w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-white focus:border-blue-500 focus:outline-none"
                            />
                            {validationErrors.rating && (
                                <p className="text-sm text-red-500">
                                    {validationErrors.rating}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="mt-6 flex items-center justify-between">
                        <button
                            type="button"
                            onClick={() => {
                                setValidationErrors({});
                                setError(null);
                                setIsAddFormVisible(false); 
                                setEditingGame(null);
                            }}
                            disabled={isLoading}
                            className="rounded-lg bg-red-700 px-4 py-3 font-medium text-slate-400 transition hover:bg-red-900 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        
                    
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isLoading ? "Saving..." : editingGame ? "Save changes" : "Add game"}
                        </button>
                    
                    </div>
                </div>
            </form>
            )}

            {(!editingGame && !isAddFormVisible) && (
                <button
                    type="button"
                    onClick={
                        () => { 
                            setIsAddFormVisible(true)
                            addGameRef.current?.scrollIntoView({
                                behavior: "smooth",
                                block: "start"
                            });
                    }}
                    className="mb-6 rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
                >
                        + Add game
                </button>
                
            )}

            <div className="relative mb-6">
                <Search
                    size={20}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by title..."
                    className="w-full rounded-lg border border-slate-300 bg-white py-3 pl-10 pr-4 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />

                {searchTerm && (
                    <button
                        type="button"
                        onClick={() => setSearchTerm("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
                        aria-label="Clear search"
                    >
                        <X size={18} />
                    </button>
                )}
            </div>

            <div className="mb-6 flex flex-col gap-4 md:flex-row">
                <select
                        value={selectedStatus}
                        onChange={(e) => setSelectedStatus(e.target.value as GameStatus | "")}
                        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 md:w-64"
                >
                        <option value="">All statuses</option>

                        {GAME_STATUSES.map(status => (
                            <option key={status} value={status}>
                                {status}
                            </option>
                        ))}
                </select>

                <select
                    value={selectedGenreId}
                    onChange={(e) => setSelectedGenreId(
                        e.target.value === "" ? "" : Number(e.target.value)
                    )}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 md:w-64"
                >
                    <option value="">All genres</option>

                    {genres.map(genre => (
                        <option key={genre.id} value={genre.id}>
                            {genre.name}
                        </option>
                    ))}
                </select>

                <select
                    value={selectedPlatformId}
                    onChange={(e) => setSelectedPlatformId(
                        e.target.value === "" ? "" : Number(e.target.value)
                    )}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 md:w-64"
                >
                    <option value="">All platforms</option>

                    {platforms.map(platform => (
                        <option key={platform.id} value={platform.id}>
                            {platform.name}
                        </option>
                    ))}
                </select>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {isLoading && <p>Loading games...</p>}

                {error && <p className="text-red-500">Error: {error}</p>}

                {!error && !isLoading && games.length > 0 && (
                    games.map(game => (
                        <GameCard 
                            key={game.id} 
                            game={game} 
                            onEdit={handleEdit} 
                            onDelete={handleDeleteModal}
                        />
                    )))}
            </div>

            {!error && !isLoading && games.length === 0 && (
                <div className="py-12 text-center">
                    <h3 className="text-xl font-semibold ttext-slate-700">
                        {debouncedSearchTerm
                            ? "No games found"
                            : "Your library is empty"}
                    </h3>

                    <p className="mt-2 text-slate-500">
                        {debouncedSearchTerm
                            ? `No games match "${debouncedSearchTerm}". Try another title.`
                            : "Add your first game to get started!"}
                    </p>
                </div>
            )}

            <div className="flex items-center justify-center gap-5 mt-8">
                <button
                    onClick={() => setCurrentPage(current => current - 1)}
                    disabled={currentPage <= 1}
                    className="px-4 py-2 rounded-lg border border-gray-600
                                bg-gray-800 text-white
                                hover:bg-gray-700 transition-colors
                                disabled:opacity-40 disabled:cursor-not-allowed
                                disabled:hover:bg-gray-800"
                >
                    Previous
                </button>

                <span className="text-sm text-gray-300">
                    Page <span className="font-semibold text-white">{currentPage}</span>
                    {" "}of{" "}
                    <span className="font-semibold text-white">{totalPages}</span>
                </span>
                
                <button
                    onClick={() => setCurrentPage(current=>current+1)}
                    disabled={currentPage >= totalPages}
                    className="px-4 py-2 rounded-lg border border-gray-600
                                bg-gray-800 text-white
                                hover:bg-gray-700 transition-colors
                                disabled:opacity-40 disabled:cursor-not-allowed
                                disabled:hover:bg-gray-800"
                >
                    Next
                </button>
            </div>

            {showDeleteModal && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
                            <div
                                role="dialog"
                                aria-modal="true"
                                aria-labelledby="delete-modal-title"
                                className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-800 p-6 shadow-xl"
                            >

                                <h2
                                    id="delete-modal-title"
                                    className="text-xl font-bold text-white"
                                >
                                    Delete game?
                                </h2>

                                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                                    Are you sure you want to permanently delete this game?
                                </p>

                                <p className="mt-3 text-sm font-medium text-red-400">
                                    This action cannot be undone.
                                </p>

                                {deleteError && (
                                    <p className="mt-4 text-sm text-red-400">
                                        {deleteError}
                                    </p>
                                )}

                                <div className="mt-6 flex justify-between gap-3">
                                    <button
                                        type="button"
                                        disabled={isDeletingGame}
                                        onClick={() => {
                                            setShowDeleteModal(false);
                                            setDeleteError("");
                                            setDeletingGameId(null);
                                        }}
                                        className="rounded-lg border border-slate-600 px-4 py-2.5 font-medium text-slate-300 transition hover:bg-slate-700 disabled:opacity-50"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="button"
                                        disabled={isDeletingGame}
                                        onClick={handleDelete}
                                        className="rounded-lg bg-red-600 px-4 py-2.5 font-medium text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {isDeletingGame ? "Deleting..." : "Delete permanently"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                {games.length === 0 && (
                    <p>NIE MA GIEREK CHŁOPIE</p>
                )}
        </div>
    );
}

export default GamesPage;
using AutoMapper;
using GameTracker.Application.DTOs;
using GameTracker.Application.Exceptions;
using GameTracker.Application.Interfaces;
using GameTracker.Domain.Entities;
using GameTracker.Domain.Enums;
using System.Reflection.Metadata.Ecma335;

namespace GameTracker.Application.Services
{
    public class GameService : IGameService
    {
        private readonly IGameRepository _repository;
        private readonly IMapper _mapper;
        private readonly ICurrentUserService _currentUserService;

        public GameService(IGameRepository repository, 
            IMapper mapper, 
            ICurrentUserService currentUserService)
        {
            _repository = repository;
            _mapper = mapper;
            _currentUserService = currentUserService;
        }

        public async Task<GameDto> CreateAsync(CreateGameDto dto)
        {
            if (dto.GenreIds.Distinct().Count() != dto.GenreIds.Count)
            {
                throw new GameValidationException(
                    "Duplicate genre IDs are not allowed.");
            }

            if (dto.PlatformIds.Distinct().Count() != dto.PlatformIds.Count)
            {
                throw new GameValidationException(
                    "Duplicate platform IDs are not allowed");
            }

            var genres = await _repository
                .GetGenresByIdsAsync(dto.GenreIds);

            if (genres.Count != dto.GenreIds.Count)
            {
                throw new GameValidationException(
                    "One or more specified genres do not exist");
            }

            var platforms = await _repository
                .GetGamePlatformsByIdsAsync(dto.PlatformIds);

            if (platforms.Count != dto.PlatformIds.Count)
            {
                throw new GameValidationException(
                    "One or more specified platforms do not exist.");
            }

            var existingGame = await _repository.GetByTitleAsync(dto.Title, _currentUserService.UserId);

            if(existingGame is not null)
                throw new GameConflictException($"Game '{dto.Title}' already exists.");

            Developer? developer = null;
            if(dto.DeveloperId.HasValue)
            {
                developer = await _repository
                    .GetDeveloperByIdAsync(dto.DeveloperId.Value);

                if(developer is null)
                    throw new DeveloperNotFoundException(dto.DeveloperId.Value);
            }

            Game game = new Game(dto.Title, 
                dto.Status, 
                dto.Rating, 
                dto.HoursPlayed,
                developer,
                genres, 
                platforms, 
                _currentUserService.UserId);

            var createdGame = await _repository.CreateAsync(game);

            return _mapper.Map<GameDto>(createdGame);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            return await _repository.DeleteAsync(id, _currentUserService.UserId);
        }

        public async Task<PagedResultDto<GameDto>> GetAllAsync(GameQueryDto query)
        {
            var result = await _repository.GetAllAsync(query, _currentUserService.UserId);

            var gameDtos = _mapper.Map<IEnumerable<GameDto>>(result.Items);

            return new PagedResultDto<GameDto>
            {
                Items = gameDtos,
                Page = query.Page,
                PageSize = query.PageSize,
                TotalCount = result.TotalCount
            };
        }

        public async Task<GameDto> GetByIdAsync(int id)
        {
            var game = await _repository.GetByIdAsync(id, _currentUserService.UserId);

            if (game is null)
                throw new GameNotFoundException(id);

            return _mapper.Map<GameDto>(game);
        }

        public async Task<IEnumerable<DeveloperDto>> GetDevelopersAsync()
        {
            var developers = await _repository.GetAllDevelopersAsync();

            return _mapper.Map<IEnumerable<DeveloperDto>>(developers);
        }

        public async Task<IEnumerable<GenreDto>> GetGenresAsync()
        {
            var genres = await _repository.GetAllGenresAsync();

            return _mapper.Map<IEnumerable<GenreDto>>(genres);
        }

        public async Task<IEnumerable<GamePlatformDto>> GetPlatformsAsync()
        {
            var platforms = await _repository.GetAllPlatformsAsync();

            return _mapper.Map<IEnumerable<GamePlatformDto>>(platforms);
        }

        public async Task<GameDto?> UpdateAsync(int id, UpdateGameDto dto)
        {
            if (dto.GenreIds.Count != dto.GenreIds.Distinct().Count())
                throw new GameValidationException("Duplicate genre IDs are not allowed");

            if (dto.PlatformIds.Count != dto.PlatformIds.Distinct().Count())
                throw new GameValidationException("Duplicate platform IDs are not allowed");

            var genres = await _repository.GetGenresByIdsAsync(dto.GenreIds);

            if (genres.Count != dto.GenreIds.Count)
                throw new GameValidationException("One or more genres do not exist");

            var platforms = await _repository.GetGamePlatformsByIdsAsync(dto.PlatformIds);

            if (platforms.Count != dto.PlatformIds.Count)
                throw new GameValidationException("One or more platforms do not exist");

            var game = await _repository.GetByIdAsync(id, _currentUserService.UserId);

            if (game is null)
                return null;

            game.UpdateDetails(
                title: dto.Title, 
                status: dto.Status, 
                rating: dto.Rating, 
                hoursPlayed: dto.HoursPlayed);

            game.SetGenres(genres);
            game.SetPlatforms(platforms);

            Developer? developer = dto.DeveloperId.HasValue 
                ? await _repository.GetDeveloperByIdAsync(dto.DeveloperId.Value)
                : null;

            game.SetDeveloper(developer);

            await _repository.UpdateAsync(game, _currentUserService.UserId);

            return _mapper.Map<GameDto>(game);
        }

        public async Task<GameStatisticsDto> GetUserGameStatisticsAsync()
        {
            var statistics = await _repository.GetUserGameStatisticsAsync(_currentUserService.UserId);

            return _mapper.Map<GameStatisticsDto>(statistics);
        }
    }
}

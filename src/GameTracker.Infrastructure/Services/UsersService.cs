using GameTracker.Application.DTOs;
using GameTracker.Application.Exceptions;
using GameTracker.Application.Interfaces;
using GameTracker.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity;

namespace GameTracker.Infrastructure.Services
{
    public class UsersService : IUsersService
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly ICurrentUserService _currentUserService;

        public UsersService(ICurrentUserService currentUserService, 
            UserManager<ApplicationUser> userManager)
        {
            _currentUserService = currentUserService;
            _userManager = userManager;
        }

        public async Task ChangePasswordAsync(ChangePasswordDto dto)
        {
            var user = await _userManager.FindByIdAsync(_currentUserService.UserId.ToString());

            if(user == null)
            {
                throw new UserNotFoundException();
            }

            var result = await _userManager.ChangePasswordAsync(
                user, 
                dto.CurrentPassword, 
                dto.NewPassword);

            if(!result.Succeeded)
            {
                var errors = result.Errors.Select(error => error.Description);

                throw new ChangePasswordException(string.Join(" ", errors));
            }
        }

        public async Task<UserDto> GetCurrentUserAsync()
        {
            var userId = _currentUserService.UserId;

            var user = await _userManager.FindByIdAsync(userId.ToString());

            if(user == null)
            {
                throw new UserNotFoundException();
            }

            return new UserDto()
            {
                Id = user.Id,
                Email = user?.Email ?? string.Empty,
                UserName = user?.UserName ?? string.Empty
            };
        }
    }
}

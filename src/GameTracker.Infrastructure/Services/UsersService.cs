using GameTracker.Application.DTOs;
using GameTracker.Application.Exceptions;
using GameTracker.Application.Interfaces;
using GameTracker.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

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

        private async Task<ApplicationUser?> CurrentUserAsync()
        {
            return await _userManager.FindByIdAsync(_currentUserService.UserId.ToString());
        }

        public async Task ChangePasswordAsync(ChangePasswordDto dto)
        {
            var user = await CurrentUserAsync();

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
            var user = await CurrentUserAsync();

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

        public async Task DeleteAccountAsync(DeleteAccountDto dto)
        {
            var user = await CurrentUserAsync();

            if(user == null)
            {
                throw new UserNotFoundException();
            }

            var validPassword = await _userManager.CheckPasswordAsync(user, dto.Password);

            if (!validPassword)
            {
                throw new AccountDeleteException("Password doesn't match");
            }

            var result = await _userManager.DeleteAsync(user);

            if (!result.Succeeded)
            {
                var errors = result.Errors.Select(e => e.Description);

                throw new AccountDeleteException(string.Join(" ", errors));
            }
        }

        public async Task<int> GetAllUsersCountAsync()
        {
            return await _userManager.Users.CountAsync();
        }
    }
}

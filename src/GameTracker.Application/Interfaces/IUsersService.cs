using GameTracker.Application.DTOs;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace GameTracker.Application.Interfaces
{
    public interface IUsersService
    {
        Task<UserDto> GetCurrentUserAsync();
        Task ChangePasswordAsync(ChangePasswordDto dto);
        Task DeleteAccountAsync(DeleteAccountDto dto);
        Task<int> GetAllUsersCountAsync();
    }
}

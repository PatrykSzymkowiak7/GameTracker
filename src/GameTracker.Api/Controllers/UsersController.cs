using GameTracker.Application.DTOs;
using GameTracker.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GameTracker.Api.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/users")]
    public class UsersController : ControllerBase
    {
        private readonly IUsersService _usersService;

        public UsersController(IUsersService usersService)
        {
            _usersService = usersService;
        }

        [HttpGet("me")]
        public async Task<ActionResult<UserDto>> GetMyInfo()
        {
            var result = await _usersService.GetCurrentUserAsync();

            return result != null ? Ok(result) : NotFound();
        }

        [HttpPut("me/password")]
        public async Task<IActionResult> ChangePassword(ChangePasswordDto dto)
        {
            await _usersService.ChangePasswordAsync(dto);

            return NoContent();
        }
    }
}

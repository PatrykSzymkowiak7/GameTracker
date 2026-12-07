using GameTracker.Application.Exceptions;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;

namespace GameTracker.Api.ExceptionHandling
{
    public class GlobalExceptionHandler : IExceptionHandler
    {
        private readonly ILogger<GlobalExceptionHandler> _logger;

        private List<Type> KnownExceptions = new List<Type>()
        {
            typeof(GameNotFoundException),
            typeof(GameConflictException),
            typeof(DeveloperNotFoundException),
            typeof(GameValidationException),
            typeof(InvalidCredentialsException),
            typeof(RegistrationException),
            typeof(UserNotFoundException),
            typeof(ChangePasswordException),
            typeof(AccountDeleteException)
        };

        public GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger)
        {
            _logger = logger;
        }

        public async ValueTask<bool> TryHandleAsync(
            HttpContext httpContext, 
            Exception exception, 
            CancellationToken cancellationToken)
        {
            if(!KnownExceptions.Contains(typeof(Exception)))
            {
                _logger.LogError(
                    exception,
                    "An unknown exception ocurred.");
            }

            var statusCode = exception switch
            {
                GameNotFoundException => StatusCodes.Status404NotFound,
                DeveloperNotFoundException => StatusCodes.Status404NotFound,
                GameValidationException => StatusCodes.Status400BadRequest,
                GameConflictException => StatusCodes.Status409Conflict,
                RegistrationException => StatusCodes.Status400BadRequest,
                InvalidCredentialsException => StatusCodes.Status401Unauthorized,
                UserNotFoundException => StatusCodes.Status400BadRequest,
                ChangePasswordException => StatusCodes.Status400BadRequest,
                AccountDeleteException => StatusCodes.Status400BadRequest,
                _ => StatusCodes.Status500InternalServerError
            };

            var title = exception switch
            { 
                GameNotFoundException => "Game not found",
                DeveloperNotFoundException => "Developer not found",
                GameValidationException => "Validation error",
                GameConflictException => "Game conflict",
                RegistrationException => "Registration failed",
                InvalidCredentialsException => "Invalid credentials",
                UserNotFoundException => "User not found",
                ChangePasswordException => "Changing password failed",
                AccountDeleteException => "Deleting account failed",
                _ => "Internal server error"
            };

            var detail = exception switch
            {
                GameNotFoundException => exception.Message,
                DeveloperNotFoundException => exception.Message,
                GameConflictException => exception.Message,
                InvalidCredentialsException => exception.Message,
                RegistrationException => exception.Message,
                UserNotFoundException => exception.Message,
                ChangePasswordException => exception.Message,
                AccountDeleteException => exception.Message,
                _ => "An unknown exception occured."
            };

            var problemDetails = new ProblemDetails
            {
                Status = statusCode,
                Title = title,
                Detail = detail
            };

            if(exception is RegistrationException registrationException)
            {
                problemDetails.Extensions["errors"] =
                    registrationException.Errors;
            }

            httpContext.Response.StatusCode = statusCode;

            await httpContext.Response.WriteAsJsonAsync(
                problemDetails, 
                cancellationToken);

            return true;
        }
    }
}

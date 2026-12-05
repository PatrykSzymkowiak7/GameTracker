using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace GameTracker.Application.Exceptions
{
    public class AccountDeleteException : Exception
    {
        public AccountDeleteException(string message) : 
            base($"Could not delete account. Error: {message}")
        {
        }
    }
}

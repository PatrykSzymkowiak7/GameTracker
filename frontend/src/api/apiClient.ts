import { UnauthorizedError } from "../errors/UnauthorizedError";
import { type ApiProblemDetails } from "../types/auth";
import { API_BASE_URL } from "../config/api";

export async function apiRequest<T>(
    endpoint: string,
    token: string,
    options?: RequestInit
): Promise<T>{
    const response = await fetch(`${API_BASE_URL}${endpoint}`, 
        {
            ...options,
            headers: { 
                ...options?.headers, 
                "Authorization": `Bearer ${token}` 
            }
        }
    )

    if(response.status === 401){
        throw new UnauthorizedError();
    }

    if(!response.ok){
        let message = `Request failed with status ${response.status}`;
        
        try{
            const problemDetails: ApiProblemDetails = await response.json();

            message = problemDetails.detail
                || problemDetails.title
                || message;

            if(problemDetails.errors){
                const validationErrors = Object.values(problemDetails.errors).flat();

                if(validationErrors.length > 0){
                    message = validationErrors.join(" ");
                }
            }
        }
        catch{

        }

        throw new Error(message);
    }

    if(response.status === 204){
        return undefined as T;
    }

    const data = await response.json();

    return data;
}
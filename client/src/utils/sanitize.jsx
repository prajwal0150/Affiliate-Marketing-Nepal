import { useState, useEffect } from 'react';

/**
 * Standard input sanitization for general text fields.
 */
export const sanitizeInputStandard = (val) => {
    if (typeof val !== 'string') return val;
    return val
        .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gmi, "")
        .replace(/<\/?[^>]+(>|$)/g, "")
        .trim();
};

/**
 * Alias for backward compatibility or more specific naming
 */
export const sanitizeInput = sanitizeInputStandard;

/**
 * Basic email validation regex.
 */
export const isValidEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
};

/**
 * Strong password validation.
 * At least 8-30 characters, 1 uppercase, 1 lowercase, 1 number, 1 special character.
 */
export const isStrongPassword = (password) => {
    const minLength = 8;
    const maxLength = 30;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    
    return password.length >= minLength && 
           password.length <= maxLength && 
           hasUpperCase && 
           hasLowerCase && 
           hasNumber && 
           hasSpecialChar;
};

/**
 * Custom Hook for debouncing a value.
 */
export const useDebounce = (value, delay) => {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
};

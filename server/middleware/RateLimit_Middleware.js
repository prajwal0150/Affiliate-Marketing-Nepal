import rateLimit from "express-rate-limit";

//--------------------------------------------  SignUp Rate Limit --------------------------------
const signUp_RateLimit = rateLimit({
    windowMs: 10 * 60 * 1000, // 10 minutes
    max: 5, // limit each IP to 5 signup requests per windowMs
    message: {
        success: false,
        error: "Too many signup attempts. Please try again after 10 minutes.",
    },
    standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
    legacyHeaders: false, // Disable the deprecated `X-RateLimit-*` headers
});

//--------------------------------------------  SignIn Rate Limit --------------------------------
const signIn_RateLimit = rateLimit({
    windowMs: 10 * 60 * 1000, // 10 minutes
    max: 6, // limit each IP to 5 signup requests per windowMs
    message: {
        success: false,
        error: "Too many signin attempts. Please try again after 10 minutes.",
    },
    standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
    legacyHeaders: false, // Disable the deprecated `X-RateLimit-*` headers
});


//--------------------------------------------  Strict Rate Limit --------------------------------
const strict_RateLimit = rateLimit({
    windowMs: 5 * 60 * 1000, // 5 minutes
    max: 10, // limit each IP to 10 requests per windowMs
    message: {
        success: false,
        error: "Too many attempts. Please try again after  5 minutes.",
    },
    standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
    legacyHeaders: false, // Disable the deprecated `X-RateLimit-*` headers
});

//--------------------------------------------  Medium Rate Limit --------------------------------
const medium_RateLimit = rateLimit({
    windowMs: 5 * 60 * 1000, // 5 minutes
    max: 20, // limit each IP to 20 requests per windowMs
    message: {
        success: false,
        error: "Too many attempts. Please try again after  5 minutes.",
    },
    standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
    legacyHeaders: false, // Disable the deprecated `X-RateLimit-*` headers
});



//--------------------------------------------  Regular Rate Limit --------------------------------
const regular_RateLimit = rateLimit({
    windowMs: 5 * 60 * 1000, // 5 minutes
    max: 200, // limit each IP to 200 requests per windowMs
    message: {
        success: false,
        error: "Too many attempts. Please try again after 5 minutes.",
    },
    standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
    legacyHeaders: false, // Disable the deprecated `X-RateLimit-*` headers
});

//--------------------------------------------  CSRF Rate Limit --------------------------------
const csrf_RateLimit = rateLimit({
    windowMs: 5 * 60 * 1000, // 5 minutes
    max: 200, // limit each IP to 200  requests per windowMs
    message: {
        success: false,
        error: "Too many  attempts. Please try again after 5 minutes.",
    },
    standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
    legacyHeaders: false, // Disable the deprecated `X-RateLimit-*` headers
});

//--------------------------------------------  Auth Check Rate Limit --------------------------------
const authCheck_RateLimit = rateLimit({
    windowMs: 5 * 60 * 1000, // 5 minutes
    max: 1000, // 1000 requests per 5 mins for state checking
    message: {
        success: false,
        error: "Too many validation attempts. Please try again later.",
    },
    standardHeaders: true,
    legacyHeaders: false,
});



export {
    signUp_RateLimit, // SignUp Rate Limit
    signIn_RateLimit, // SignIn Rate Limit
    csrf_RateLimit,  // CSRF Rate Limit
    strict_RateLimit, // Strict Rate Limit
    medium_RateLimit, // Medium Rate Limit
    regular_RateLimit, // Regular Rate Limit
    authCheck_RateLimit, // Auth Check Rate Limit
};

import crypto from 'crypto';

// Middleware to generate CSRF token and set it as a cookie
export const generateCSRF_Middleware = (req, res) => {
    const token = crypto.randomBytes(32).toString('hex'); // generate random 32-byte token
    res.cookie('C_R_F', token, {
        httpOnly: true,   // not accessible via JS
        secure: process.env.NODE_ENV === 'production', // HTTPS only in prod
        sameSite: 'lax', // prevent cross-site requests
        maxAge: 1000 * 60 * 60 // 1 hour
    });

    res.json({
        token: token,
    })
};


// Middleware to verify CSRF token from request headers or body
export const verifyCSRF_Middleware = (req, res, next) => {
    const tokenFromCookie = req.cookies['C_R_F'];       // token stored in cookie
    const tokenFromRequest = req.headers['x-csrf-token'] || req.body._csrf; // token sent from client

    if (!tokenFromCookie || !tokenFromRequest) {
        return res.status(403).json({ success: false, message: 'CSRF token missing' });
    }

    if (tokenFromCookie !== tokenFromRequest) {
        return res.status(403).json({ success: false, message: 'Invalid CSRF token' });
    }

    next();
};


// export const generateCSRF_Middleware = (req, res) => {
//     if (!req.session.csrfToken) {
//         req.session.csrfToken = crypto.randomBytes(32).toString('hex');
//     }

//     res.cookie('C_R_F', req.session.csrfToken, {
//         httpOnly: true,
//         secure: process.env.NODE_ENV === 'production',
//         sameSite: 'lax',
//         maxAge: 1000 * 60 * 60
//     });

//     res.json({
//         token: req.session.csrfToken,
//     });
// };


// export const verifyCSRF_Middleware = (req, res, next) => {
//     const tokenFromCookie = req.cookies['C_R_F'];
//     const tokenFromHeader = req.headers['x-csrf-token'];

//     if (!tokenFromCookie || !tokenFromHeader) {
//         return res.status(403).json({ success: false, message: 'CSRF token missing' });
//     }

//     if (tokenFromCookie !== tokenFromHeader) {
//         return res.status(403).json({ success: false, message: 'Invalid CSRF token' });
//     }

//     next();
// };


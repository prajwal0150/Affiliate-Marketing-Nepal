import crypto from 'crypto';



export function generate_sessionToken_utils() {

    // Generate a 32-byte (256-bit) random session token
    const sessionToken = crypto.randomBytes(32).toString('hex');
    return sessionToken;
}

export function generate_Secure_Token_utils() {

    // Generate a 32-byte (256-bit) random session token
    const secure_token = crypto.randomBytes(32).toString('hex');
    return secure_token;
}


export function generate_Six_Digits_OTP() {

    const code = Math.floor(100000 + Math.random() * 900000);

    return code;


}

export function generateOrderNumber() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = Math.floor(100000 + Math.random() * 900000); // 6 random digits
    return `ORD-${year}${month}${day}-${random}`;
}

export function generateTrackingNumber() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = Math.floor(1000 + Math.random() * 9000); // 4 random digits
    return `TRK-${year}${month}${day}-${random}`;
}

export function generate_Short_Id(length = 6) {
    return crypto.randomBytes(Math.ceil(length / 2))
        .toString('hex')
        .slice(0, length);
}

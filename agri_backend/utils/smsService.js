const axios = require('axios');

/**
 * Send SMS using Malert.io API
 * @param {string} mobileNumber - Mobile number (10 digits)
 * @param {string} message - SMS message content
 * @returns {Promise} - API response
 */
const sendSMS = async (mobileNumber, message) => {
    try {
        const { SMS_API_USERNAME, SMS_API_PASSWORD, SMS_API_SENDERID, SMS_API_ROUTE, SMS_API_TYPE } = process.env;

        // Malert.io API endpoint
        const baseUrl = 'https://apps.malert.io/api/api_http.php';

        // Ensure mobile number has country code (prepend +91 for Indian numbers)
        let formattedNumber = mobileNumber;
        if (!formattedNumber.startsWith('+')) {
            formattedNumber = `+91${formattedNumber}`;
        }

        // Prepare request parameters (matching Python/Django implementation)
        const params = {
            username: SMS_API_USERNAME,
            password: SMS_API_PASSWORD,
            senderid: SMS_API_SENDERID,
            to: formattedNumber,          // Changed from 'number' to 'to'
            text: message,                 // Changed from 'message' to 'text'
            route: SMS_API_ROUTE,
            type: SMS_API_TYPE || 'text'
        };

        console.log(`📤 Sending SMS to ${formattedNumber} via Malert.io...`);

        // Make API request
        const response = await axios.get(baseUrl, { params });

        console.log(`📨 Malert.io API Response: ${response.data}`);

        // Check for success in response (Malert.io returns "OK" or "success")
        if (response.data && (response.data.toLowerCase().includes('success') || response.data.startsWith('OK'))) {
            console.log(`✅ SMS sent successfully to ${formattedNumber}`);
            return {
                success: true,
                data: response.data
            };
        } else {
            console.error(`⚠️ Malert.io API returned unexpected response: ${response.data}`);
            return {
                success: false,
                error: `API response: ${response.data}`
            };
        }
    } catch (error) {
        console.error('❌ SMS sending failed:', error.message);
        if (error.response) {
            console.error('API Error Response:', error.response.data);
        }

        // Don't throw error - just log it and return failure
        // This prevents OTP flow from breaking if SMS service is down
        return {
            success: false,
            error: error.message
        };
    }
};

/**
 * Send OTP via SMS
 * @param {string} mobileNumber - Mobile number (10 digits)
 * @param {string} otp - OTP code
 */
const sendOTP = async (mobileNumber, otp) => {
    // Using registered template format matching Django implementation (JainConnect)
    const message = `Your One Time Password (OTP) is ${otp}. Use this OTP to log in to the JainConnect Portal. This OTP is valid for 10 minutes and can be used only once.\n\nHaegl Technologies Pvt. Ltd.`;

    return await sendSMS(mobileNumber, message);
};

module.exports = {
    sendSMS,
    sendOTP
};
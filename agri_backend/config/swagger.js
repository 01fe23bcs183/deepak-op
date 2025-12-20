const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Agriculture IoT API',
            version: '1.0.0',
            description: 'API documentation for Agriculture IoT Backend with MQTT, WebSocket, and Authentication',
            contact: {
                name: 'API Support',
                email: 'support@agriiot.com'
            },
            license: {
                name: 'MIT',
                url: 'https://opensource.org/licenses/MIT'
            }
        },
        servers: [
            {
                url: 'http://localhost:5000',
                description: 'Development server'
            }
        ],
        components: {
            securitySchemes: {
                BearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                    description: 'Enter your JWT token in the format: Bearer <token>'
                }
            }
        },
        security: [
            {
                BearerAuth: []
            }
        ]
    },
    apis: ['./routes/*.js', './server.js']
};

const specs = swaggerJsdoc(options);

module.exports = { swaggerUi, specs };

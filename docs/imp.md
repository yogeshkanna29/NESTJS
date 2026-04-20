node -e "const sgMail=require('@sendgrid/mail'); console.log(typeof sgMail.setApiKey)"

grep -r 'send-grid'

https://app.sendgrid.com/onboarding


JWT

node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

SendGrid Response: [
  Response {
    statusCode: 202,
    body: '',
    headers: Object [AxiosHeaders] {
      server: 'nginx',
      date: 'Thu, 16 Apr 2026 07:16:16 GMT',
      'content-length': '0',
      connection: 'keep-alive',
      'x-message-id': 'kufKK0eWTMCfGdMtKLq3bA',
      'access-control-allow-origin': 'https://sendgrid.api-docs.io',
      'access-control-allow-methods': 'POST',
      'access-control-allow-headers': 'Authorization, Content-Type, On-behalf-of, x-sg-elas-acl',
      'access-control-max-age': '600',
      'x-no-cors-reason': 'https://sendgrid.com/docs/Classroom/Basics/API/cors.html',
      'strict-transport-security': 'max-age=31536000; includeSubDomains',
      'content-security-policy': "frame-ancestors 'none'",
      'cache-control': 'no-cache',
      'x-content-type-options': 'no-sniff',
      'referrer-policy': 'strict-origin-when-cross-origin'
    }
  },
  ''
]

npx prisma migrate dev --name update_email_queue

npx prisma generate
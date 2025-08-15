import functions from '@google-cloud/functions-framework'
import jwt from'jsonwebtoken'
import sgMail from '@sendgrid/mail'

sgMail.setApiKey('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')

functions.http('sendemail', async (req, res) => {
  try {
    res.set('Access-Control-Allow-Origin', '*');
    if (req.method === 'OPTIONS') {
      res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
      res.set('Access-Control-Allow-Headers', 'Origin, Content-Type, Accept');
      res.set('Access-Control-Max-Age', '3600');
      res.status(204).send('');
    } else {
      const token = req.body
      const body = jwt.verify(token, 'webhook_secret_4bmHVU3WLMBTm3go4chGEu', { algorithms: ['HS256'] }, async function(err, payload) {
        if (err) {
          throw new Error(err)
        }
        let { status, mergeVariables, from, url } = payload.data
        let { letter } = mergeVariables
        if ( status == 'ready' ) {
          const msg = {
            to: {
              name: from.firstName,
              email: letter.email
            },
            from: {
              name: 'The Compass of Truth Team',
              email: 'team@mail.compassoftruth.app'
            },
            templateId: 'd-3f5783f9bdcf462593c6f2a42ae23600',
            dynamicTemplateData: {
              firstname: from.firstName,
              url
            }
          }
          let result = await sgMail.send(msg)
          res.status(200).send('success');
        }
        if ( status == 'processed_for_delivery' ){
          let { trackingNumber } = payload.data
          const msg = {
            to: {
              name: from.firstName,
              email: letter.email
            },
            from: {
              name: 'The Compass of Truth Team',
              email: 'team@mail.compassoftruth.app'
            },
            templateId: 'd-b08ea03de21447288fa34fa6451f244e',
            dynamicTemplateData: {
              firstname: from.firstName,
              trackingNumber
            }
          }
          console.log(msg)
          let result = await sgMail.send(msg)
          res.status(200).send('success');
        }
        console.log(payload)
        res.status(200).send('no processing');
      })
    }
  }
  catch(error){
    res.status(500).send(error)
  }
});
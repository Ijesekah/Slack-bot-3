const axios = require("axios");

require("dotenv").config();

const { App } = require("@slack/bolt");
const { text } = require("body-parser");

const app = new App({
    token:  process.env.SLACK_BOT_TOKEN,
    appToken: process.env.SLACK_APP_TOKEN,
    socketMode: true
});

app.command("/kat-help", async ({ ack, respond }) => {
    await ack();
    await respond({
        text:
        `Available Commands:
        /kat-help - Shows this list
        /kat-ping - Check bot latency
        /kat-meme - Gives a random meme
        /kat-truthordare - Give a random truth or dare
        /kat-roast - Give a random roast
        /kat-ask <question> - Ask any quetion
        /kat-8ball - Ask question for yes a random answer`
    })
})

app.command("/kat-ping", async ({command,ack,respond}) => {
    const start = Date.now();
    await ack();
    const latency = Date.now()-start;
    await respond({ text: `Pong!\nLatency: ${latency}ms`});
});

app.command("/kat-meme", async ({ ack, respond}) => {
    await ack();

    try{
        const response = await axios.get("https://meme-api.com/gimme");

        await respond({
           // response_type: "in_channel",
            text: response.data.title,
            blocks: [
                {
                    type: "section",
                    text: { type: "mrkdwn", text: `*${response.data.title}*}`}
                },
                {
                    type: "image",
                    image_url: response.data.url,
                    alt_text: response.data.title
                }
            ]
        });
   } catch (err) {
    await respond({ text: "Failed to fetch meme"})
   }
});

(async () => {
    await app.start();
    console.log("bot is running!");
})();
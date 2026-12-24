const axios = require("axios");

require("dotenv").config();

const { App } = require("@slack/bolt");

const app = new App({
    token:  process.env.SLACK_BOT_TOKEN,
    appToken: process.env.SLACK_APP_TOKEN,
    socketMode: true
});

app.command("/kat-ping", async ({command,ack,respond}) => {
    const start = Date.now();
    await ack();
    const latency = Date.now()-start;
    await respond({ text: `Pong!\nLatency: ${latency}ms`});
});

(async () => {
    await app.start();
    console.log("bot is running!");
})();

app.command("/kat-help", async ({ ack, respond }) => {
    await ack();
    await respond({
        text:
        `Available Commands:
        /kat-list - Shows this list
        /kat-ping - Check bot latency
        /kat-meme - Gives a random meme
        /kat-truthordare - Give a random truth or dare
        /kat-roast - Give a random roast
        /kat-ask <question> - Ask any quetion
        /kat-8ball - Ask question for yes or no answer`
    })
})
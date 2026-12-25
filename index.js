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
        /kat-truthordare <truth/dare>- Give a random truth or dare
        /kat-roast <@friend>- Give a random roast
        /kat-poll - Use for voting
        /kat-8ball <question>- Gives a random yes or no answer`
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
            response_type: "in_channel",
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

app.command("/kat-truthordare", async ({ ack,respond, command}) => {
    await ack();

    try {
        const truthUrl = "https://api.truthordarebot.xyz/v1/truth?rating=pg";

        const dareUrl = "https://api.truthordarebot.xyz/v1/dare?rating=pg";

        let choice = command.text.toLowerCase().trim();
        let url;

        if(choice === "truth") {
            url = truthUrl;
        } else if (choice === "dare") {
            url = dareUrl;
        } else {
            //No choice picked
            const urls = [truthUrl, dareUrl];
            url = urls [Math.floor(Math.random() * urls.length)];
            choice = url === truthUrl ? "truth" : "dare";
        }

        const response = await axios.get(url);

        const emoji =choice === "truth" ? "🙃" : "😰";
        await respond({
            response_type: "in_channel",
            text: `${emoji} *${choice.toUpperCase()}:* ${response.data.question}`
        });
    } catch (err) {
        await respond({ text:"Failed to fetch truth or dare"});
    }
});

app.command("/kat-roast", async ({ ack, respond,command}) => {
    await ack();

    try{
        const target = command.text.trim() || `<@{command.user_id}>`;

        const response = await axios.get("https://insult.mattbas.org/api/insult.json");

        await respond({
            response_type: "in_channel",
            text: `${target}, ${response.data.insult}`
        });
    } catch (err) {
        console.error(err);
        await respond({
            text :"Failed to fetch roast"
        });
    }
});

app.command("/kat-8ball", async ({ ack, respond, command}) => {
    await ack();

    const question = command.text.trim();

    if (!question) {
        await respond({
            text: "Ask like `/kat-ball will I pass my exam?"
        });
        return;
    }

    const answers = [
        "Yes definately",
        "It's certain",
        "Without a doubt",
        "Most likely",
        "Signs point to yes",
        "The stars says no",
        "Very doubtful",
        "100% yes",
        "Don't count on it",
        "Outlook not so good",
        "My reply is no",
        "Nahhh",
        "Cannot predict now",
        "Ask again later",
        "Reply hazy, try again",
        "Most likely",
    ];

    const answer = answers[Math.floor(Math.random() *  answers.length)];

    await respond({
            response_type: "in_channel",
            text: `🎱 *Question:* ${question}\n*Answer:*  ${answer}`
    });
});

const polls =new Map();

app.command("/kat-poll", async ({ ack, respond, command, client}) => {
    await ack();

    const parts = command.text.split("|").map(p => p.trim());
    const question = parts[0];
    const options = parts.slice(1);

    if (!question || options.length < 2) {
        await respond({
                text: " Use like `/kat-poll Best subject? | Maths | English | Biology`"
            });
            return;
        }

        const result = await client.chat.postMessage({
            channel: command.channel_id,
            text: `📊 ${question}`,
            blocks: buildPollBlocks(question, options, {})
        });
        polls.set(result.ts, { question, options, votes: {}});
        });

        function buildPollBlocks(question, options, votes) {
            const counts = options.map((_, i) =>
            Object.values(votes).filter(v => v === i).length);

            return [
                {
                    type: "section",
                    text: { type: "mrkdwn", text: `📊 *${question}*`}
                },
                {
                    type: "actions",
                    elements: options.map((option, i) => ({
                        type: "button",
                        text: { type: "plain_text", text:`${option} - ${counts[i]}`},
                        action_id: `poll_vote_${i}`,
                        value: String(i)
                    }))
                }
            ];
        }

        app.action(/^poll_vote_\d+$/, async ({ ack, body, respond }) => {
            await ack();
            console.log("BUTTON CLICKED")


            const poll = polls.get(body.message.ts);
            if (!poll) return;

            const choice = Number(body.actions[0].value);
            poll.votes[body.user.id] = choice;

            await respond({
                replace_original: true,
                text: `📊 ${poll.question}`,
                blocks: buildPollBlocks(poll.question, poll.options, poll.votes)
            });
});
(async () => {
    await app.start();
    console.log("bot is running!");
})();

const GAME_ID = "7822549414";

async function updateCounter() {
  const response = await fetch(
    `https://games.roblox.com/v1/games?universeIds=${GAME_ID}`
  );

  const data = await response.json();
  const game = data.data?.[0];

  if (!game) throw new Error("Roblox game not found");

  const players = game.playing;

  const webhook = process.env.DISCORD_WEBHOOK_URL;

  const message = {
    content: `🟢 **RAF Station Cranwell**\n👥 **${players} players online**`,
  };

  await fetch(webhook, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(message),
  });
}

updateCounter().catch(console.error);

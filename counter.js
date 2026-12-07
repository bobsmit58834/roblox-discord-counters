
const fs = require("fs");

const PLACE_ID = "7822549414";
const WEBHOOK = process.env.DISCORD_WEBHOOK_URL;

async function main() {
  if (!WEBHOOK) throw new Error("Discord webhook secret missing");

  // Find the Roblox universe ID from the place ID
  const universeResponse = await fetch(
    `https://apis.roblox.com/universes/v1/places/${PLACE_ID}/universe`
  );
  if (!universeResponse.ok) throw new Error("Could not find Roblox game");

  const { universeId } = await universeResponse.json();

  // Get current player count
  const response = await fetch(
    `https://games.roblox.com/v1/games?universeIds=${universeId}`
  );
  if (!response.ok) throw new Error("Could not get player count");

  const data = await response.json();
  const game = data.data?.[0];
  if (!game) throw new Error("Game data unavailable");

  const content =
    `🟢 **RAF Station Cranwell**\n` +
    `👥 **${game.playing} players online**`;

  const idFile = "message-id.txt";
  let messageId = fs.existsSync(idFile)
    ? fs.readFileSync(idFile, "utf8").trim()
    : "";

  // Edit the existing Discord message
  if (messageId) {
    const edit = await fetch(
      `${WEBHOOK}/messages/${messageId}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content })
      }
    );

    if (edit.ok) {
      console.log("Discord counter updated!");
      return;
    }

    if (edit.status !== 404) {
      throw new Error(`Discord edit failed: ${edit.status}`);
    }
  }

  // Create the first message
  const created = await fetch(`${WEBHOOK}?wait=true`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content })
  });

  if (!created.ok) throw new Error("Could not create Discord message");

  const message = await created.json();
  fs.writeFileSync(idFile, message.id);
  console.log("Discord counter created!");
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});

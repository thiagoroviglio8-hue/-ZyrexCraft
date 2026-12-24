const { EmbedBuilder } = require("discord.js");
const PURPLE = 0x6D28D9;
function embed(title, description) { return new EmbedBuilder().setColor(PURPLE).setTitle(title).setDescription(description).setTimestamp(); }
module.exports = { embed, PURPLE };

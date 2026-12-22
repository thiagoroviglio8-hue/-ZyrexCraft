const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const config = require("../config");

module.exports = {
 data: new SlashCommandBuilder().setName("servidor").setDescription("Muestra la información del servidor Minecraft de Black Moon."),
 async execute(i) {
  const e = new EmbedBuilder()
   .setColor(0x6D28D9)
   .setTitle("🌐 Black Moon | SERVIDOR MINECRAFT")
   .setDescription(`**IP:** ${config.minecraft.ip}\n**Puerto:** ${config.minecraft.port}\n**Versión:** ${config.minecraft.version}\n\n¡Te esperamos dentro de Black Moon!`)
   .setFooter({ text: "Black Moon • Información oficial" })
   .setTimestamp();
  await i.reply({ embeds: [e] });
 }
};

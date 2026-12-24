const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const config = require("../config");

module.exports = {
 data: new SlashCommandBuilder().setName("servidor").setDescription("Muestra la información del servidor Minecraft de Capi MC Network."),
 async execute(i) {
  const e = new EmbedBuilder()
   .setColor(0x6D28D9)
   .setTitle("🌐 Capi MC Network | SERVIDOR MINECRAFT")
   .setDescription(`**IP:** ${config.minecraft.ip}\n**Puerto:** ${config.minecraft.port}\n**Versión:** ${config.minecraft.version}\n\n¡Te esperamos dentro de Capi MC Network!`)
   .setFooter({ text: "Capi MC Network • Información oficial" })
   .setTimestamp();
  await i.reply({ embeds: [e] });
 }
};

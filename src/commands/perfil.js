const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const db = require("../database/store");

module.exports = {
 data: new SlashCommandBuilder().setName("perfil").setDescription("Muestra tu perfil o el de otro miembro.").addUserOption(o => o.setName("usuario").setDescription("Miembro a consultar")),
 async execute(i) {
  const target = i.options.getUser("usuario") || i.user;
  const u = db.user(target.id);
  const card = new EmbedBuilder()
   .setColor(0x6D28D9)
   .setTitle("Perfil de Capi MC Network")
   .setThumbnail(target.displayAvatarURL())
   .setDescription(`**Usuario:** ${target}\n**Nivel:** ${u.level}\n**XP:** ${u.xp}\n**Monedas:** ${u.coins}\n**Mensajes:** ${u.messages}`)
   .setFooter({ text: "Capi MC Network • Comunidad" });
  await i.reply({ embeds: [card] });
 }
};
const {
  SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder,
  StringSelectMenuBuilder, ButtonBuilder, ButtonStyle
} = require("discord.js");
const db = require("../database/store");

function getSettings(guildId) {
  const all = db.all();
  all.settings ||= {};
  all.settings[guildId] ||= {};
  const settings = all.settings[guildId];
  settings.ticketTypes ||= [];
  settings.ticketPanel ||= {
    title: "🎫 Centro de soporte • Capi MC Network",
    description: "Selecciona en el menú el motivo por el que necesitas ayuda. Se abrirá un canal privado para que el equipo pueda atenderte."
  };
  for (const key of ["title", "description"]) {
    if (typeof settings.ticketPanel[key] === "string") {
      settings.ticketPanel[key] = settings.ticketPanel[key].replace(/MineNovate(?: Market)?|CircuMC(?: Network)?|CIRCUMC/gi, "Capi MC Network");
    }
  }
  return settings;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName("ticket")
    .setDescription("Abre la configuración del sistema de tickets.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand(sub => sub.setName("config").setDescription("Configura todo el sistema de tickets desde un menú.")),

  async execute(i) {
    const settings = getSettings(i.guildId);
    const embed = new EmbedBuilder()
      .setColor(0x6D28D9)
      .setTitle("⚙️ Configuración de tickets • Capi MC Network")
      .setDescription("Administra el sistema desde este menú. Puedes crear tipos, editar el panel, publicar el menú y consultar o eliminar opciones.")
      .addFields(
        { name: "Tipos configurados", value: String(settings.ticketTypes.length), inline: true },
        { name: "Panel", value: settings.ticketPanel.title, inline: true }
      )
      .setFooter({ text: "Capi MC Network • Solo administradores" });
    const row1 = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId("ticketcfg:add").setLabel("Añadir tipo").setEmoji("➕").setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId("ticketcfg:remove").setLabel("Quitar tipo").setEmoji("➖").setStyle(ButtonStyle.Danger),
      new ButtonBuilder().setCustomId("ticketcfg:list").setLabel("Ver tipos").setEmoji("📋").setStyle(ButtonStyle.Secondary)
    );
    const row2 = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId("ticketcfg:panel").setLabel("Editar panel").setEmoji("📝").setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId("ticketcfg:publish").setLabel("Publicar menú").setEmoji("📨").setStyle(ButtonStyle.Primary)
    );
    return i.reply({ embeds: [embed], components: [row1, row2], ephemeral: true });
  }
};

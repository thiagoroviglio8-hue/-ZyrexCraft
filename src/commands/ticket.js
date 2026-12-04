const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  ChannelType
} = require("discord.js");
const db = require("../database/store");

function getSettings(guildId) {
  const all = db.all();
  all.settings ||= {};
  all.settings[guildId] ||= {};
  const settings = all.settings[guildId];
  settings.ticketTypes ||= [];
  settings.ticketPanel ||= {
    title: "🎫 Centro de soporte • CircuMC",
    description: "Selecciona en el menú el motivo por el que necesitas ayuda. Se abrirá un canal privado para que el equipo pueda atenderte."
  };
  return settings;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName("ticket")
    .setDescription("Configura y publica el sistema de tickets de CircuMC.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand(sub => sub
      .setName("panel")
      .setDescription("Publica el menú de tickets con el texto que elijas.")
      .addStringOption(o => o.setName("titulo").setDescription("Título del panel").setRequired(false).setMaxLength(256))
      .addStringOption(o => o.setName("texto").setDescription("Texto que aparecerá en el panel").setRequired(false).setMaxLength(4000)))
    .addSubcommand(sub => sub
      .setName("agregar")
      .setDescription("Añade un tipo de ticket al menú.")
      .addStringOption(o => o.setName("nombre").setDescription("Nombre que verá el usuario").setRequired(true).setMaxLength(80))
      .addStringOption(o => o.setName("descripcion").setDescription("Explica para qué sirve esta opción").setRequired(true).setMaxLength(100))
      .addChannelOption(o => o.setName("categoria").setDescription("Categoría donde se crearán estos tickets").addChannelTypes(ChannelType.GuildCategory).setRequired(true))
      .addStringOption(o => o.setName("emoji").setDescription("Emoji opcional para el menú").setRequired(false).setMaxLength(20))
      .addStringOption(o => o.setName("mensaje").setDescription("Texto personalizado que aparecerá dentro del ticket").setRequired(false).setMaxLength(1000)))
    .addSubcommand(sub => sub
      .setName("quitar")
      .setDescription("Elimina un tipo de ticket del menú.")
      .addStringOption(o => o.setName("nombre").setDescription("Nombre exacto del tipo que quieres quitar").setRequired(true).setMaxLength(80)))
    .addSubcommand(sub => sub
      .setName("listar")
      .setDescription("Muestra los tipos de ticket configurados.")),

  async execute(i) {
    const settings = getSettings(i.guildId);
    const action = i.options.getSubcommand();

    if (action === "agregar") {
      const name = i.options.getString("nombre").trim();
      const description = i.options.getString("descripcion").trim();
      const category = i.options.getChannel("categoria");
      const emoji = i.options.getString("emoji") || "🎫";
      const message = i.options.getString("mensaje") || "";
      if (settings.ticketTypes.some(t => t.name.toLowerCase() === name.toLowerCase())) {
        return i.reply({ content: "⚠️ Ya existe un tipo de ticket con ese nombre.", ephemeral: true });
      }
      if (settings.ticketTypes.length >= 25) {
        return i.reply({ content: "⚠️ Discord permite un máximo de 25 opciones en este menú. Elimina una antes de añadir otra.", ephemeral: true });
      }
      settings.ticketTypes.push({ name, description, categoryId: category.id, emoji, message });
      db.save();
      return i.reply({ content: `✅ Añadí **${name}** al menú. Los tickets de este tipo se crearán en ${category}.`, ephemeral: true });
    }

    if (action === "quitar") {
      const name = i.options.getString("nombre").trim();
      const before = settings.ticketTypes.length;
      settings.ticketTypes = settings.ticketTypes.filter(t => t.name.toLowerCase() !== name.toLowerCase());
      if (settings.ticketTypes.length === before) {
        return i.reply({ content: "No encontré ese tipo de ticket. Usa /ticket listar para ver los nombres.", ephemeral: true });
      }
      db.save();
      return i.reply({ content: `✅ Eliminé **${name}** del menú. Los tickets que ya existen no se modificarán.`, ephemeral: true });
    }

    if (action === "listar") {
      if (!settings.ticketTypes.length) {
        return i.reply({ content: "Todavía no hay tipos configurados. Crea uno con /ticket agregar.", ephemeral: true });
      }
      const lines = settings.ticketTypes.map((t, n) => `${n + 1}. ${t.emoji || "🎫"} **${t.name}** — ${t.description} (<#${t.categoryId}>)`);
      return i.reply({ content: `**Tipos de ticket configurados:**\n${lines.join("\n")}`, ephemeral: true });
    }

    if (action === "panel") {
      const title = i.options.getString("titulo");
      const description = i.options.getString("texto");
      if (title) settings.ticketPanel.title = title;
      if (description) settings.ticketPanel.description = description;
      db.save();

      if (!settings.ticketTypes.length) {
        return i.reply({
          content: "Primero crea al menos un tipo de ticket con /ticket agregar. Después usa /ticket panel para publicar el menú.",
          ephemeral: true
        });
      }

      const embed = new EmbedBuilder()
        .setColor(0x1677FF)
        .setTitle(settings.ticketPanel.title)
        .setDescription(settings.ticketPanel.description)
        .setFooter({ text: "CircuMC Network • Centro de soporte" })
        .setTimestamp();

      const menu = new StringSelectMenuBuilder()
        .setCustomId("ticket:select")
        .setPlaceholder("Selecciona qué tipo de ayuda necesitas...")
        .addOptions(settings.ticketTypes.map((t, index) => ({
          label: t.name.slice(0, 100),
          description: t.description.slice(0, 100),
          value: t.name,
          emoji: t.emoji || "🎫"
        })));

      await i.channel.send({ embeds: [embed], components: [new ActionRowBuilder().addComponents(menu)] });
      return i.reply({ content: "✅ Menú de tickets publicado. Puedes cambiar el título o el texto y volver a usar /ticket panel cuando quieras.", ephemeral: true });
    }
  }
};

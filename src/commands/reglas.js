const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("reglas")
    .setDescription("Publica el panel interactivo de reglas de CircuMC.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(i) {
    const embed = new EmbedBuilder()
      .setColor(0x1677FF)
      .setTitle("📜 REGLAMENTO OFICIAL • CIRCUMC")
      .setDescription(
        "¡Te damos la bienvenida a CircuMC! 💙\n\n" +
        "Nuestra comunidad busca ser un espacio agradable y justo para todos. " +
        "Pulsa uno de los botones para consultar las normas de **Discord** o **Minecraft**.\n\n" +
        "Al participar en nuestra comunidad, aceptas respetar estas reglas. " +
        "El incumplimiento puede dar lugar a advertencias o sanciones según la gravedad."
      )
      .setFooter({ text: "CircuMC Network • Respeta, juega y disfruta" })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("rules:discord")
        .setLabel("Reglas de Discord")
        .setEmoji("💬")
        .setStyle(ButtonStyle.Primary),
      new ButtonBuilder()
        .setCustomId("rules:minecraft")
        .setLabel("Reglas de Minecraft")
        .setEmoji("⛏️")
        .setStyle(ButtonStyle.Success)
    );

    await i.channel.send({ embeds: [embed], components: [row] });
    await i.reply({ content: "✅ Panel de reglas de CircuMC publicado correctamente.", ephemeral: true });
  }
};

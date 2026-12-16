// Multi-language texts shown by the code (action messages, widget content).
export const MESSAGES = {
  noCredentials: {
    en: 'Enter your DualSun email and password first.',
    fr: "Renseignez d'abord l'e-mail et le mot de passe DualSun.",
    de: 'Geben Sie zuerst Ihre DualSun-E-Mail und Ihr Passwort ein.',
    es: 'Introduzca primero su correo y contraseña de DualSun.',
  },
  connectionOk: (count) => ({
    en: `DualSun cloud OK: ${count} installation(s) found.`,
    fr: `Cloud DualSun OK : ${count} installation(s) trouvée(s).`,
    de: `DualSun-Cloud OK: ${count} Anlage(n) gefunden.`,
    es: `Nube DualSun OK: ${count} instalación(es) encontrada(s).`,
  }),
  refreshed: (count) => ({
    en: `Data refreshed (${count} installation(s)).`,
    fr: `Données actualisées (${count} installation(s)).`,
    de: `Daten aktualisiert (${count} Anlage(n)).`,
    es: `Datos actualizados (${count} instalación(es)).`,
  }),
};

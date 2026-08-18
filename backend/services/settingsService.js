const { SystemSettings } = require('../models');

async function updateSetting(settingKey, settingValue) {
  const [setting] = await SystemSettings.findOrCreate({
    where: { settingKey },
    defaults: { settingValue }
  });
  if (setting.settingValue !== settingValue) {
    setting.settingValue = settingValue;
    await setting.save();
  }
  return setting;
}

async function getWardenSettings() {
  const settings = await SystemSettings.findAll({ where: { settingKey: ['general_notes', 'hostel_rules'] } });
  const values = Object.fromEntries(settings.map((setting) => [setting.settingKey, setting.settingValue]));
  return { general_notes: values.general_notes || '', hostel_rules: values.hostel_rules || '' };
}

module.exports = { updateSetting, getWardenSettings };

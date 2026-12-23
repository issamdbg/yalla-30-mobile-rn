const { withAndroidStyles } = require('@expo/config-plugins');

/**
 * Keeps Android system bars dark to match the app's dark Moroccan theme:
 * - light status/navigation bar icons
 * - no automatic light contrast scrim behind the transparent navigation bar
 *   (3-button navigation on Android 11–14)
 */
module.exports = function withDarkSystemBars(config) {
  return withAndroidStyles(config, (cfg) => {
    const styles = cfg.modResults.resources.style ?? [];
    const appTheme = styles.find((style) => style.$ && style.$.name === 'AppTheme');
    if (appTheme) {
      appTheme.item = appTheme.item ?? [];
      const overrides = {
        'android:windowLightStatusBar': 'false',
        'android:windowLightNavigationBar': 'false',
        'android:enforceNavigationBarContrast': 'false',
      };
      for (const [name, value] of Object.entries(overrides)) {
        const existing = appTheme.item.find((item) => item.$ && item.$.name === name);
        if (existing) existing._ = value;
        else appTheme.item.push({ _: value, $: { name } });
      }
    }
    return cfg;
  });
};

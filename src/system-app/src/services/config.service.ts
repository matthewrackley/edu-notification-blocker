import fs from 'fs';
import { env } from '../utils/env';
import { type InstallationWebsiteConfig } from '../types/installation.types';


class ConfigService {
  private _config: InstallationWebsiteConfig = {
    schoolDomain: 'lamar.edu',
    trackBlackboard: true,
    trackMicrosoft365: true,
    trackGoogleWorkspace: false
  };
  get config() {
    return this._config;
  }
  // Singleton instance implementation
  private static instance: ConfigService;
  private constructor () {
    if (fs.existsSync(env.installConfig)) {
      if (fs.existsSync(env.installConfigFile)) {
        this._config = this.loadFromFile();
        console.log("Configuration loaded successfully from file.");
      } else {
        console.warn(`Config directory exists but config file not found at ${ env.installConfigFile }, creating new one with default values.`);
        this.saveToFile();
      }
    } else {
      fs.mkdirSync(env.installConfig, { recursive: true });
      console.log("No existing config found, creating new one with default values.");
      this.saveToFile();
    }
  }
  public static getInstance(): ConfigService {
    if (!ConfigService.instance) {
      ConfigService.instance = new ConfigService();
    }
    return ConfigService.instance;
  }
  /**
   * Saves the current configuration to a file. If the file does not exist, it will be created along with any necessary directories.
   * @returns {InstallationWebsiteConfig} The configuration object that was saved.
   * @throws Will throw an error if the configuration cannot be saved due to file system issues.
   */
  saveToFile (): InstallationWebsiteConfig {
    if (!fs.existsSync(env.installConfig)) {
      fs.mkdirSync(env.installConfig, { recursive: true });
      console.log(`Config directory created at ${ env.installConfig }.`);
    }
    fs.writeFileSync(env.installConfigFile, JSON.stringify(this._config, null, 2), 'utf-8');
    console.log("Configuration updated and saved to file:", env.installConfigFile);
    return this._config;
  }
  validate = (partial: Partial<InstallationWebsiteConfig>): InstallationWebsiteConfig => ({
      schoolDomain: typeof partial.schoolDomain === 'string' ? partial.schoolDomain : this._config.schoolDomain,
      trackBlackboard: typeof partial.trackBlackboard === 'boolean' ? partial.trackBlackboard : this._config.trackBlackboard,
      trackMicrosoft365: typeof partial.trackMicrosoft365 === 'boolean' ? partial.trackMicrosoft365 : this._config.trackMicrosoft365,
      trackGoogleWorkspace: typeof partial.trackGoogleWorkspace === 'boolean' ? partial.trackGoogleWorkspace : this._config.trackGoogleWorkspace
    });
  updateConfig(partial: Partial<InstallationWebsiteConfig>): InstallationWebsiteConfig {
    return this._config = this.validate(partial);
  }
  /**
   * Loads the configuration from a file. If the file does not exist, it will create one with default values.
   * @returns {InstallationWebsiteConfig} The loaded configuration object.
   * @throws Will throw an error if the configuration file is invalid or cannot be read.
   */
  loadFromFile (): InstallationWebsiteConfig {
    if (!fs.existsSync(env.installConfigFile)) {
      console.warn(`Config file not found at ${ env.installConfigFile }, using default configuration.`);
      this.saveToFile();
      return this._config;
    }
    const raw = fs.readFileSync(env.installConfigFile, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<InstallationWebsiteConfig>;
    return this.updateConfig(parsed);
  }
}

export const configService = ConfigService.getInstance();

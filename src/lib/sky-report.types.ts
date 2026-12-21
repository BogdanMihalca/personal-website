export interface SkyReport {
  /** In °C */
  temp: number;
  /** "clear sky" */
  text: string;
  /** OpenWeather's code: "01d" is a clear day, "10n" a rainy night */
  icon: string;
  /** In km/h */
  wind: number;
  /** How much of the sky is covered, in percent, now and every 3 hours for 5 days */
  clouds: [time: number, percent: number][];
}

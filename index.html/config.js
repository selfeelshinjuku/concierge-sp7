export const APP_CONFIG = {
  // 予約マスター（Apps Script Webアプリ）のJSON。コース/オプションの正はこちら。
  masterUrl:
    'https://script.google.com/macros/s/AKfycbwjqPciyK083tSIHRThsHAlGMXj3nI42kS1mHvuTkOpS_eGZCA6yJPuhFi0HkbxIWlVSw/exec',
  // マスター取得に失敗したときの同梱フォールバック（master-live.json のコピー）
  masterFallbackUrl: './assets/data/master-fallback.json',
  masterFetchTimeoutMs: 8000,
  // 最終確認からの引き継ぎ先（yoyaku2 本体）
  yoyaku2Url: 'https://selfeelshinjuku.github.io/yoyaku2/',
};

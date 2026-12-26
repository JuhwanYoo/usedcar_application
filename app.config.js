// 웹 빌드를 하위 경로에 올릴 때만(예: GitHub Pages 의 /저장소이름) WEB_BASE_URL 로 기준 경로를 준다.
// 값이 없으면 app.json 그대로다. 앱(iOS·Android) 빌드에는 영향이 없다.
module.exports = ({ config }) => {
  const baseUrl = process.env.WEB_BASE_URL;
  if (!baseUrl) return config;
  return { ...config, experiments: { ...config.experiments, baseUrl } };
};

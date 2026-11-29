// Standalone imports retain their authored HTML, styles, scripts and metadata.
export const isStandalonePage = file => /(?:^|\/)projects\/ai-game-design\/(?:pages|snapshots)\/.*\.html$/.test(file.replaceAll('\\', '/'));

# API ドキュメント

このサイトはエージェント向けの発見用メタデータを公開しています。

## 公開エンドポイント
- `/.well-known/api-catalog` - API カタログ (application/linkset+json)
- `/openapi.json` - OpenAPI 定義
- `/healthz` - ヘルスチェック
- `/.well-known/agent-skills/index.json` - Agent Skills インデックス

## 補足
- 各ページの Markdown 版は静的ファイルとして公開しています（`/index.md`, `/activity.md`, `/research.md`, `/docs/api.md`）。
- 一覧は `/llms.txt` を参照してください。
